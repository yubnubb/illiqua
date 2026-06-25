export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { mintCellNFT } from "@/lib/xrpl";
import { buildCertificateImage } from "@/lib/certificate";
import { uploadMetadataToArweave, uploadToArweave, buildCellMetadata, arweaveUrl } from "@/lib/arweave";
import {
  getNextCellNumber,
  createCell,
  upsertHolder,
  getArtwork,
  getSupabaseAdmin,
} from "@/lib/supabase";

type MintMode = "next" | "random" | "pick";

async function getRandomAvailableCell(): Promise<number | null> {
  const db = getSupabaseAdmin();

  const { count: soldCount } = await db
    .from("cells")
    .select("*", { count: "exact", head: true });

  const totalSold = soldCount ?? 0;
  const artwork = await getArtwork();
  const totalTokens = artwork?.total_tokens ?? 100000;
  const totalAvailable = totalTokens - totalSold;

  if (totalAvailable <= 0) return null;

  const { data: soldCells } = await db
    .from("cells")
    .select("cell_number");

  const soldSet = new Set((soldCells ?? []).map((c: { cell_number: number }) => c.cell_number));

  let attempts = 0;
  while (attempts < 100) {
    const candidate = Math.floor(Math.random() * totalTokens) + 1;
    if (!soldSet.has(candidate)) return candidate;
    attempts++;
  }

  return getNextCellNumber();
}

async function validateCellAvailable(cellNumber: number): Promise<number | null> {
  const artworkConfig = await getArtwork();
  const maxCells = artworkConfig?.total_tokens ?? 100000;
  if (cellNumber < 1 || cellNumber > maxCells) return null;

  const db = getSupabaseAdmin();
  const { data } = await db
    .from("cells")
    .select("cell_number")
    .eq("cell_number", cellNumber)
    .single();

  if (data) return null;
  return cellNumber;
}

export async function POST(request: NextRequest) {
  try {
    // ── Step 1: Parse request ─────────────────────────────────────────────
    const body = await request.json();
    const { walletAddress, mode = "next", cellNumber: requestedCell } = body as {
      walletAddress: string;
      mode: MintMode;
      cellNumber?: number;
    };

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
        cellNumber = await validateCellAvailable(requestedCell);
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

    if (!cellNumber) {
      return NextResponse.json(
        { error: "All 1,000,000 cells have been claimed" },
        { status: 410 }
      );
    }

    // Calculate grid coordinates
    const gridX = (cellNumber - 1) % (artwork.grid_cols ?? 400);
    const gridY = Math.floor((cellNumber - 1) / (artwork.grid_cols ?? 400));

    // ── Step 4: Fetch artwork and generate flattened PNG certificate ──────
    // Fetch the actual artwork bytes from Arweave so they can be embedded
    // directly into the certificate (no external URL reference at render time).
    const artworkRes = await fetch(arweaveUrl(artwork.arweave_master_url));
    if (!artworkRes.ok) {
      throw new Error(
        `Failed to fetch artwork from Arweave: ${artworkRes.status}`
      );
    }
    const artworkArrayBuffer = await artworkRes.arrayBuffer();
    const artworkBuffer = Buffer.from(artworkArrayBuffer);
    const artworkMimeType =
      artworkRes.headers.get("content-type") ?? "image/svg+xml";
    const artworkDataUri = `data:${artworkMimeType};base64,${artworkBuffer.toString("base64")}`;

    const certificatePng = await buildCertificateImage(
      cellNumber,
      gridX,
      gridY,
      artworkDataUri,
      artwork.total_tokens,
      artwork.grid_cols,
      artwork.grid_rows,
      artwork.name,
      artwork.artist,
      artwork.edition_number,
      artwork.edition_size
    );

    const certificateArweaveId = await uploadToArweave(
      certificatePng,
      "image/png",
      { "Asset-Type": "Certificate", "Cell-Number": cellNumber.toString() }
    );
    const certificateUrl = arweaveUrl(certificateArweaveId);

    // ── Step 5: Build and upload NFT metadata to Arweave ────────────────────
    // IMPORTANT: pass the bare certificateArweaveId here, NOT certificateUrl —
    // buildCellMetadata() calls arweaveUrl() internally. Passing the already-
    // built URL causes a double-prefixed broken image link in the metadata.
    const metadata = buildCellMetadata(
      cellNumber,
      gridX,
      gridY,
      certificateArweaveId
    );

    const metadataArweaveId = await uploadMetadataToArweave(metadata);
    const metadataUrl = arweaveUrl(metadataArweaveId);

    // ── Step 6: Mint NFT on XRPL ────────────────────────────────────────────
    const mintResult = await mintCellNFT(metadataUrl, walletAddress);

    if (!mintResult.success) {
      return NextResponse.json(
        { error: "NFT mint failed" },
        { status: 500 }
      );
    }

    // ── Step 7: Create cell record in Supabase ──────────────────────────────
    const cellCreated = await createCell(
      cellNumber,
      walletAddress,
      mintResult.nftTokenId,
      metadataUrl
    );

    if (!cellCreated) {
      console.error("CRITICAL: NFT minted but cell record failed", {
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
      message: `Cell #${cellNumber.toString().padStart(7, "0")} minted successfully via ${mode} mode`,
    });

  } catch (error) {
    console.error("Mint error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Mint failed" },
      { status: 500 }
    );
  }
}