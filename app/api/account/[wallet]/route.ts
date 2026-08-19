export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ wallet: string }> }
) {
  try {
    const { wallet } = await params;

    if (!wallet) {
      return NextResponse.json(
        { error: "wallet is required" },
        { status: 400 }
      );
    }

    const db = getSupabaseAdmin();

    const { data: holder } = await db
      .from("holders")
      .select("email")
      .eq("wallet_address", wallet)
      .maybeSingle();

    // 'minted' = legacy pre-broker purchases. 'sold' = the broker model's
    // completed state, set by broker-accept. Both represent a real,
    // completed purchase — a cell still sitting at 'reserved' isn't owned
    // yet, so it's correctly excluded either way.
    const { data: cells, error } = await db
      .from("cells")
      .select("cell_number, grid_x, grid_y, nft_id, certificate_arweave_url, minted_at, sold_at")
      .eq("owner_wallet", wallet)
      .in("status", ["minted", "sold"])
      .order("cell_number", { ascending: true });

    if (error) throw error;

    // Reuse the existing minted_at field name rather than requiring a
    // frontend change — legacy cells already have minted_at set;
    // broker-settled cells only have sold_at, so fall back to that under
    // the same field the page already reads.
    const normalizedCells = (cells ?? []).map((c) => ({
      ...c,
      minted_at: c.minted_at ?? c.sold_at,
    }));

    return NextResponse.json({
      success: true,
      wallet,
      email: holder?.email ?? null,
      cells: normalizedCells,
    });

  } catch (error) {
    console.error("Account lookup error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load account" },
      { status: 500 }
    );
  }
}