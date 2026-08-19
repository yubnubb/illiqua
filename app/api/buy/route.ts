export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createBuyOfferPayload } from "@/lib/illiqua/xaman";
import {
  getNextCellNumber,
  reserveCell,
  releaseCell,
  getArtwork,
  getSupabaseAdmin,
} from "@/lib/illiqua/supabase-admin";

type MintMode = "next" | "random" | "pick";

const TWO_MINUTES_MS = 2 * 60 * 1000;

// Same reservation-staleness logic as app/api/mint/route.ts — duplicated
// here rather than shared, since /api/mint's own copy of this logic is
// expected to become dead code once broker-accept replaces its mint tail.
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
    const { walletAddress, mode = "next", cellNumber: requestedCell, paymentAmount } = (await request.json()) as {
      walletAddress: string;
      mode: MintMode;
      cellNumber?: number;
      paymentAmount?: number;
    };

    if (!walletAddress) {
      return NextResponse.json({ error: "walletAddress is required" }, { status: 400 });
    }

    // Buyer's chosen contribution — floored at 2 XRP. The charity's sell
    // offer floor (1.8 XRP, in MintingScreen.tsx) is exactly 90% of this
    // minimum, so a flat 2 XRP purchase with the 10% broker fee stays
    // valid against XRPL's brokered-accept rule.
    const amountXrp = Math.max(2, Number(paymentAmount) || 2);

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

    // ── Resolve which cell ──────────────────────────────────────────────
    let cellNumber: number | null = null;

    if ((mode === "next" || mode === "random") && requestedCell) {
      const validated = await validateCellAvailable(requestedCell, artwork.total_tokens);
      if (validated) cellNumber = validated;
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

    // ── Reserve it — atomic UPDATE, listed -> reserved ──────────────────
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

    // ── Get the real NFT this cell already is ───────────────────────────
    // A buy offer needs a real NFTokenID up front — unlike the old plain
    // Payment, which didn't need to reference anything specific.
    const db = getSupabaseAdmin();
    const { data: cellRow, error: cellError } = await db
      .from("cells")
      .select("nft_id")
      .eq("cell_number", cellNumber)
      .single();

    if (cellError || !cellRow?.nft_id) {
      await releaseCell(cellNumber);
      return NextResponse.json(
        { error: `Cell #${cellNumber} is missing its NFT ID — cannot create a buy offer` },
        { status: 500 }
      );
    }

    // ── Create the buy-offer payload ────────────────────────────────────
    let payload;
    try {
      payload = await createBuyOfferPayload(cellRow.nft_id, artwork.charity_wallet_address, amountXrp);
    } catch (payloadError) {
      // Payload creation failed after reservation succeeded — release it
      // so the cell doesn't sit stuck in 'reserved' for no reason.
      await releaseCell(cellNumber);
      throw payloadError;
    }

    return NextResponse.json({
      success: true,
      uuid: payload.uuid,
      qrPng: payload.qrPng,
      deepLink: payload.deepLink,
      websocketUrl: payload.websocketUrl,
      cellNumber,
    });

  } catch (error) {
    console.error("Buy payload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create buy offer request" },
      { status: 500 }
    );
  }
}