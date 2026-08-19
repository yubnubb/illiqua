export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import {
  getNextCellNumber,
  reserveCell,
  releaseCell,
  getArtwork,
  getSupabaseAdmin,
} from "@/lib/illiqua/supabase-admin";

type MintMode = "next" | "random" | "pick";

const TWO_MINUTES_MS = 2 * 60 * 1000;

async function releaseIfStaleReservation(cellNumber: number): Promise<boolean> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("cells")
    .select("status, reserved_at")
    .eq("cell_number", cellNumber)
    .maybeSingle();

  if (error) {
    console.error(`releaseIfStaleReservation query failed for cell ${cellNumber}:`, error.message);
    return false;
  }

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

    const saleAmountXrp = Math.max(2, Number(paymentAmount) || 2);

    if (!walletAddress) {
      return NextResponse.json({ error: "walletAddress is required" }, { status: 400 });
    }

    // ── Step 2: Get artwork record ────────────────────────────────────────
    const artwork = await getArtwork();
    if (!artwork) {
      return NextResponse.json({ error: "Artwork record not found" }, { status: 404 });
    }

    if (!artwork.charity_wallet_address) {
      return NextResponse.json(
        { error: "This campaign has no authorized charity wallet yet" },
        { status: 400 }
      );
    }

    // ── Step 3: Resolve cell number based on mode ─────────────────────────
    let cellNumber: number | null = null;

    if ((mode === "next" || mode === "random") && requestedCell) {
      const validated = await validateCellAvailable(requestedCell, artwork.total_tokens);
      if (validated) {
        cellNumber = validated;
      }
    }

    if (!cellNumber) {
      switch (mode) {
        case "next":
          cellNumber = await getNextCellNumber();
          break;

        case "random":
          cellNumber = await getRandomAvailableCell();
          if (!cellNumber) {
            return NextResponse.json({ error: "No available cells found" }, { status: 410 });
          }
          break;

        case "pick":
          if (!requestedCell) {
            return NextResponse.json({ error: "cellNumber is required for pick mode" }, { status: 400 });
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
          return NextResponse.json({ error: "Invalid mode. Use next, random, or pick" }, { status: 400 });
      }
    }

    if (!cellNumber) {
      return NextResponse.json({ error: "No available cells found or all cells claimed" }, { status: 410 });
    }

    const gridX = (cellNumber - 1) % (artwork.grid_cols ?? 100);
    const gridY = Math.floor((cellNumber - 1) / (artwork.grid_cols ?? 100));

    // ── Step 3b: ATOMIC RESERVATION ──────────────────────────────────────
    let reservationId = await reserveCell(cellNumber, walletAddress);

    if (!reservationId) {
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

    // ── Step 4: Look up the NFT the charity already minted for this cell ──
    // Nothing gets minted here anymore. The charity minted and listed this
    // cell ahead of time, via their own signing app — this just confirms
    // that happened and returns what's needed to build a buy offer.
    try {
      const db = getSupabaseAdmin();
      const { data: cellRow, error: cellRowError } = await db
        .from("cells")
        .select("nft_id, charity_sell_offer_id")
        .eq("cell_number", cellNumber)
        .single();

      if (cellRowError || !cellRow?.nft_id) {
        await releaseCell(cellNumber);
        return NextResponse.json(
          { error: `Cell #${cellNumber} hasn't been minted by the charity yet` },
          { status: 500 }
        );
      }

      if (!cellRow.charity_sell_offer_id) {
        await releaseCell(cellNumber);
        return NextResponse.json(
          { error: `Cell #${cellNumber} has no charity sell offer on record` },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        cell: {
          cellNumber,
          gridX,
          gridY,
        },
        nft: {
          tokenId: cellRow.nft_id,
          ownerAddress: artwork.charity_wallet_address,
        },
        amountXrp: saleAmountXrp,
      });

    } catch (lookupError) {
      await releaseCell(cellNumber);
      console.error("Cell lookup error:", lookupError);
      return NextResponse.json(
        { error: lookupError instanceof Error ? lookupError.message : "Failed to look up cell" },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error("Mint error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Request failed" },
      { status: 500 }
    );
  }
}