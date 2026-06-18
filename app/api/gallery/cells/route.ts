export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const wallet = searchParams.get("wallet");

    // Get all owned cells
    const { data: cells, error } = await getSupabaseAdmin()
      .from("cells")
      .select("cell_number, grid_x, grid_y, owner_wallet")
      .not("owner_wallet", "is", null);

    if (error) throw error;

    // Get wallet specific cells if wallet provided
    let walletCells: typeof cells = [];
    if (wallet) {
      const { data: wCells, error: wError } = await getSupabaseAdmin()
        .from("cells")
        .select("cell_number, grid_x, grid_y, owner_wallet")
        .eq("owner_wallet", wallet);

      if (wError) throw wError;
      walletCells = wCells ?? [];
    }

    return NextResponse.json({
      cells: cells ?? [],
      walletCells,
      totalSold: cells?.length ?? 0,
    });

  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed" },
      { status: 500 }
    );
  }
}