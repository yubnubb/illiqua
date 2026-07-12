export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase";
import { arweaveUrl } from "@/lib/protocol/arweave";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const wallet = searchParams.get("wallet");
    const db = getSupabaseAdmin();

    // Get all owned cells
    const { data: cells, error } = await db
      .from("cells")
      .select("cell_number, grid_x, grid_y, owner_wallet")
      .not("owner_wallet", "is", null);

    if (error) throw error;

    // Get wallet specific cells if wallet provided
    let walletCells: typeof cells = [];
    if (wallet) {
      const { data: wCells, error: wError } = await db
        .from("cells")
        .select("cell_number, grid_x, grid_y, owner_wallet")
        .eq("owner_wallet", wallet);

      if (wError) throw wError;
      walletCells = wCells ?? [];
    }

    // Get artwork record so the frontend can load the real image
    const { data: artwork, error: artworkError } = await db
      .from("artwork")
      .select("arweave_master_url, grid_size, grid_cols, grid_rows, total_tokens")
      .eq("slug", "ominous-ripples")
      .single();

    if (artworkError) throw artworkError;

    return NextResponse.json({
      cells: cells ?? [],
      walletCells,
      totalSold: cells?.length ?? 0,
      artworkUrl: artwork?.arweave_master_url
        ? '/artwork/placeholder.png'
        : "/artwork/placeholder.png",
      gridSize: artwork?.grid_size ?? 400,
      gridCols: artwork?.grid_cols ?? 400,
      gridRows: artwork?.grid_rows ?? 250,
      totalSupply: artwork?.total_tokens ?? 100000,
    });

  } catch (error) {
    console.error("Gallery cells error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed" },
      { status: 500 }
    );
  }
}