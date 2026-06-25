export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { Client } from "xrpl";

const SOURCE_TAG = parseInt(process.env.XRPL_SOURCE_TAG ?? "0");
const XRPL_NETWORK = process.env.XRPL_NETWORK ?? "wss://s.altnet.rippletest.net:51233";
const ISSUER_ADDRESS = process.env.XRPL_ISSUER_ADDRESS!;

// Fetch all transactions from the issuer wallet and count those
// that have our SourceTag — this gives a true on-chain count
// independent of what's in Supabase.
async function countSourceTagTransactions(): Promise<{
  total: number;
  byType: Record<string, number>;
  recent: Array<{ type: string; hash: string; date: string }>;
}> {
  const client = new Client(XRPL_NETWORK, { connectionTimeout: 10000 });
  await client.connect();

  try {
    const response = await client.request({
      command: "account_tx",
      account: ISSUER_ADDRESS,
      limit: 400,
      forward: false,
    });

    const txs = (response.result.transactions ?? []) as any[];
    const tagged = txs.filter((t: any) =>
      t.tx?.SourceTag === SOURCE_TAG
    );

    const byType: Record<string, number> = {};
    const recent: Array<{ type: string; hash: string; date: string }> = [];

    for (const t of tagged as any[]) {
      const type = t.tx?.TransactionType ?? "Unknown";
      byType[type] = (byType[type] ?? 0) + 1;

      if (recent.length < 10) {
        const rippleEpoch = 946684800;
        const date = t.tx?.date
          ? new Date((t.tx.date + rippleEpoch) * 1000).toISOString()
          : "";
        recent.push({
          type,
          hash: t.tx?.hash ?? "",
          date,
        });
      }
    }

    return { total: tagged.length, byType, recent };
  } finally {
    await client.disconnect();
  }
}

// GET — returns aggregated stats from Supabase + XRPL SourceTag transaction counts
export async function GET(request: NextRequest) {
  try {
    // Check beta cookie
    const cookie = request.cookies.get("beta_access");
    if (cookie?.value !== "granted") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getSupabaseAdmin();

    // Run Supabase queries and XRPL query in parallel
    const [
      { count: cellsSold },
      { count: totalTransactions },
      { count: confirmedTransactions },
      { count: pendingTransactions },
      { count: totalHolders },
      { data: recentMints },
      { data: artwork },
      xrplStats,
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
      countSourceTagTransactions(),
    ]);

    const totalTokens = artwork?.total_tokens ?? 100000;
    const percentageSold = ((cellsSold ?? 0) / totalTokens * 100).toFixed(4);

    return NextResponse.json({
      success: true,
      sourceTag: SOURCE_TAG,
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
      xrpl: {
        sourceTagTransactionCount: xrplStats.total,
        byType: xrplStats.byType,
        recentTaggedTransactions: xrplStats.recent,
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