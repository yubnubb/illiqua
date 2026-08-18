export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { mintCellNFT } from "@/lib/protocol/xrpl";
import { buildCertificateImage } from "@/lib/protocol/certificate";
import { uploadMetadataToArweave, uploadToArweave, buildCellMetadata, arweaveUrl } from "@/lib/protocol/arweave";
import {
  getNextCellNumber,
  reserveCell,
  confirmCell,
  releaseCell,
  upsertHolder,
  getArtwork,
  getSupabaseAdmin,
} from "@/lib/illiqua/supabase-admin";

type MintMode = "next" | "random" | "pick";

const TWO_MINUTES_MS = 2 * 60 * 1000;

// Returns true once a cell is free to reserve right now — either it's
// already 'listed' and untouched, or it was 'reserved' but that
// reservation went stale (buyer's flow died mid-purchase — Xaman
// timeout, closed tab) and just got cleared back to 'listed'. Returns
// false if no row exists at all (the charity hasn't minted this cell
// yet — the opposite of the old model, where a missing row meant
// "untouched and free") or the cell is genuinely taken.
async function releaseIfStaleReservation(cellNumber: number): Promise<boolean> {
  const db = getSupabaseAdmin();
  const { data } = await db
    .from("cells")
    .select("status, reserved_at")
    .eq("cell_number", cellNumber)
    .maybeSingle();

  if (!data) return false;

  if (data.status === "listed") return true;
  if (data.status !== "reserved") return false;

  const reservedAt = data.reserved_at ? new Date(data.reserved_at).getTime() : 0;
  if (Date.now() - reservedAt < TWO_MINUTES_MS) return false;

  await releaseCell(cellNumber);
  return true;
}

async function getRandomAvailableCell(): Promise<number | null> {
  const db = getSupabaseAdmin();
  const { data: listedCells } = await db
    .from("cells")
    .select("cell_number")
    .eq("status", "listed");

  if (!listedCells || listedCells.length === 0) return null;

  const randomIndex = Math.floor(Math.random() * listedCells.length);
  return listedCells[randomIndex].cell_number;
}

async function validateCellAvailable(cellNumber: number, totalTokens: number): Promise<number | null> {
  if (cellNumber < 1 || cellNumber > totalTokens) return null;

  const available = await releaseIfStaleReservation(cellNumber);
  return available ? cellNumber : null;
}

export async function POST(request: NextRequest) {
  try {
    // ── Step 1: Parse request ─────────────────────────────────────────────
    const body = await request.json();
    const { walletAddress, mode = "next", cellNumber: requestedCell, paymentAmount } = body as {
      walletAddress: string;
      mode: MintMode;
      cellNumber?: number;
      paymentAmount?: number;
    };

    // Buyer's chosen contribution — floored at the 2 XRP minimum regardless
    // of what the client sends, since this value becomes the sell offer price.
    const saleAmountXrp = Math.max(2, Number(paymentAmount) || 2);

    if (!walletAddress) {
      return NextResponse.json(
        { error: "walletAddress is required" },
        { status: 400 }
      );
    }

    // ── Step 2: Get artwork record ────────────────────────────────────────
    const artwork = await getArtwork();
    if (!artwork) {
      return NextResponse.json(
        { error: "Artwork record not found" },
        { status: 404 }
      );
    }

    if (!artwork.arweave_master_url) {
      return NextResponse.json(
        { error: "Artwork not yet uploaded to Arweave" },
        { status: 400 }
      );
    }

    // ── Step 3: Resolve cell number based on mode ─────────────────────────
    let cellNumber: number | null = null;

    // If a specific cell was previewed for next/random mode, use it
    // directly rather than picking a new one — this ensures the user
    // gets the cell they saw in the showcase preview.
    // Fall back to normal mode resolution if validation fails.
    if ((mode === "next" || mode === "random") && requestedCell) {
      const validated = await validateCellAvailable(
        requestedCell,
        artwork.total_tokens
      );
      if (validated) {
        cellNumber = validated;
      }
      // If cell was taken between preview and mint, fall through
      // to the switch statement to pick a fresh one
    }

    if (!cellNumber) {
      switch (mode) {
        case "next":
          cellNumber = await getNextCellNumber();
          break;

        case "random":
          cellNumber = await getRandomAvailableCell();
          if (!cellNumber) {
            return NextResponse.json(
              { error: "No available cells found" },
              { status: 410 }
            );
          }
          break;

        case "pick":
          if (!requestedCell) {
            return NextResponse.json(
              { error: "cellNumber is required for pick mode" },
              { status: 400 }
            );
          }
          cellNumber = await validateCellAvailable(requestedCell, artwork.total_tokens);
          if (!cellNumber) {
            return NextResponse.json(
              { error: `Cell #${requestedCell} is already claimed or invalid` },
              { status: 409 }
            );
          }
          break;

        default:
          return NextResponse.json(
            { error: "Invalid mode. Use next, random, or pick" },
            { status: 400 }
          );
      }
    }

    if (!cellNumber) {
      return NextResponse.json(
        { error: "No available cells found or all cells claimed" },
        { status: 410 }
      );
    }

    // Calculate grid coordinates
    const gridX = (cellNumber - 1) % (artwork.grid_cols ?? 100);
    const gridY = Math.floor((cellNumber - 1) / (artwork.grid_cols ?? 100));

    // ── Step 3b: ATOMIC RESERVATION ──────────────────────────────────────────
    // Claims a 'listed' cell via a conditional UPDATE — the charity's batch
    // mint already created this row ahead of any buyer. See reserveCell()
    // in supabase-admin.ts for the full explanation of why this changed
    // from the old INSERT-based approach to this one.
    let reservationId = await reserveCell(cellNumber, walletAddress);

    if (!reservationId) {
      // Either genuinely taken, or a stale reservation needs clearing first.
      const freed = await releaseIfStaleReservation(cellNumber);
      if (freed) {
        reservationId = await reserveCell(cellNumber, walletAddress);
      }
    }

    if (!reservationId) {
      return NextResponse.json(
        { error: `Cell #${cellNumber} was just claimed by another buyer, or hasn't been minted by the charity yet. Please try again.` },
        { status: 409 }
      );
    }

    // ── Step 4-9: Fetch certificate, build metadata, mint, confirm ───────────
    // NOTE: everything below this point still reflects the OLD
    // mint-on-purchase model — it mints directly to the buyer via
    // mintCellNFT(). That's no longer architecturally correct now that
    // the charity mints ahead of time via their own signing app; Illiqua's
    // real job here becomes brokering an *existing* listing, not minting
    // a new one. This is intentionally not rewritten yet — that's the
    // next roadmap step (buyer creates a buy offer, Illiqua broker-accepts
    // it). Left functional and compiling in the meantime.
    //
    // Wrapped in try/catch — if anything fails after reservation, release
    // the cell (reverts to 'listed', doesn't delete) so it's available again.
    try {
    const db = getSupabaseAdmin();
    const { data: preGenerated } = await db
      .from("certificate_assets")
      .select("certificate_arweave_id, certificate_arweave_url")
      .eq("cell_number", cellNumber)
      .single();

    let certificateArweaveId: string;
    let certificateUrl: string;

    if (preGenerated) {
      console.log(`[mint] Using pre-generated certificate for cell ${cellNumber}`);
      certificateArweaveId = preGenerated.certificate_arweave_id;
      certificateUrl = preGenerated.certificate_arweave_url;
    } else {
      console.log(`[mint] No pre-generated certificate found for cell ${cellNumber}, generating on the fly`);

      const certificatePng = await buildCertificateImage(
        cellNumber,
        gridX,
        gridY,
        artwork.total_tokens,
        artwork.grid_cols,
        artwork.grid_rows
      );

      certificateArweaveId = await uploadToArweave(
        certificatePng,
        "image/png",
        { "Asset-Type": "Certificate", "Cell-Number": cellNumber.toString() }
      );
      certificateUrl = arweaveUrl(certificateArweaveId);
    }

    // ── Step 5: Build and upload NFT metadata to Arweave ────────────────────
    // IMPORTANT: pass the bare certificateArweaveId here, NOT certificateUrl —
    // buildCellMetadata() calls arweaveUrl() internally. Passing the already-
    // built URL causes a double-prefixed broken image link in the metadata.
    const metadata = buildCellMetadata(
      cellNumber,
      gridX,
      gridY,
      certificateArweaveId,
      artwork.total_tokens,
      artwork.grid_cols,
      artwork.grid_rows
    );

    const metadataArweaveId = await uploadMetadataToArweave(metadata);
    const metadataUrl = arweaveUrl(metadataArweaveId);

    // ── Step 6: Mint NFT on XRPL ────────────────────────────────────────────
    const mintResult = await mintCellNFT(metadataUrl, walletAddress, cellNumber, saleAmountXrp);

    if (!mintResult.success) {
      // Mint failed — release the reservation so the cell becomes available again
      await releaseCell(cellNumber);
      return NextResponse.json(
        { error: "NFT mint failed" },
        { status: 500 }
      );
    }

    // ── Step 7: Confirm cell reservation with NFT details ───────────────────
    const cellConfirmed = await confirmCell(
      cellNumber,
      mintResult.nftTokenId,
      metadataUrl,
      mintResult.offerId,
      certificateUrl,
      saleAmountXrp
    );

    if (!cellConfirmed) {
      console.error("CRITICAL: NFT minted but cell confirmation failed", {
        cellNumber,
        walletAddress,
        nftTokenId: mintResult.nftTokenId,
      });
    }

    // ── Step 8: Update holder record ────────────────────────────────────────
    await upsertHolder(walletAddress);

    // ── Step 9: Return success ──────────────────────────────────────────────
    return NextResponse.json({
      success: true,
      mode,
      cell: {
        cellNumber,
        gridX,
        gridY,
      },
      nft: {
        tokenId: mintResult.nftTokenId,
        mintTxHash: mintResult.mintTxHash,
        offerTxHash: mintResult.offerTxHash,
        offerId: mintResult.offerId,
      },
      metadata: {
        arweaveId: metadataArweaveId,
        arweaveUrl: metadataUrl,
      },
      certificate: {
        arweaveId: certificateArweaveId,
        arweaveUrl: certificateUrl,
      },
      message: `Cell #${cellNumber.toString().padStart(4, "0")} minted successfully via ${mode} mode`,
    });

    } catch (mintError) {
      // Something failed after reservation — release cell so it's available again
      await releaseCell(cellNumber);
      console.error("Mint pipeline error:", mintError);
      return NextResponse.json(
        { error: mintError instanceof Error ? mintError.message : "Mint failed" },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error("Mint error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Mint failed" },
      { status: 500 }
    );
  }
}