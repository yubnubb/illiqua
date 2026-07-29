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

    const { data: cells, error } = await db
      .from("cells")
      .select("cell_number, grid_x, grid_y, nft_id, certificate_arweave_url, minted_at")
      .eq("owner_wallet", wallet)
      .eq("status", "minted")
      .order("cell_number", { ascending: true });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      wallet,
      email: holder?.email ?? null,
      cells: cells ?? [],
    });

  } catch (error) {
    console.error("Account lookup error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load account" },
      { status: 500 }
    );
  }
}
