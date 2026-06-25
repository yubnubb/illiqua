export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

// GET — returns aggregated stats from Supabase + XRPL transaction counts
// This is polled by the admin dashboard every 10 seconds
export async function GET(request: NextRequest) {
  try {
    // Check beta cookie
    const cookie = request.cookies.get("beta_access");
    if (cookie?.value !== "granted") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getSupabaseAdmin();

    // Get stats from Supabase
    const [
      { count: cellsSold },
      { count: totalTransactions },
      { count: confirmedTransactions },
      { count: pendingTransactions },
      { count: totalHolders },
      { data: recentMints },
      { data: artwork },
    ] = await Promise.all([
      db.from("cells").select("*", { count: "exact", head: true }),
      db.from("transactions").select("*", { count: "exact", head: true }),
      db.from("transactions").select("*", { count: "exact", head: true }).eq("status", "confirmed"),
      db.from("transactions").select("*", { count: "exact", head: true }).eq("status", "pending"),
      db.from("holders").select("*", { count: "exact", head: true }),
      db.from("mint_logs")
        .select("stage, mint_tx_hash, nft_token_id, destination_wallet, created_at")
        .eq("stage", "mint_succeeded")
        .order("created_at", { ascending: false })
        .limit(10),
      db.from("artwork")
        .select("name, total_tokens, grid_cols, grid_rows, edition_number, edition_size, artist")
        .eq("slug", "ominous-ripples")
        .single(),
    ]);

    const totalTokens = artwork?.total_tokens ?? 100000;
    const percentageSold = ((cellsSold ?? 0) / totalTokens * 100).toFixed(4);

    return NextResponse.json({
      success: true,
      sourceTag: parseInt(process.env.XRPL_SOURCE_TAG ?? "0"),
      artwork: artwork ?? null,
      stats: {
        cellsSold: cellsSold ?? 0,
        totalTokens,
        percentageSold,
        totalTransactions: totalTransactions ?? 0,
        confirmedTransactions: confirmedTransactions ?? 0,
        pendingTransactions: pendingTransactions ?? 0,
        totalHolders: totalHolders ?? 0,
      },
      recentMints: recentMints ?? [],
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch stats" },
      { status: 500 }
    );
  }
}