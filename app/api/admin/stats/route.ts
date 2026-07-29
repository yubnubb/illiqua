export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, getOrphanedPayments } from "@/lib/illiqua/supabase-admin";
import { Client } from "xrpl";
import { createHmac, timingSafeEqual } from "crypto";

const XRPL_NETWORK = process.env.XRPL_NETWORK ?? "wss://s.altnet.rippletest.net:51233";
const ISSUER_ADDRESS = process.env.XRPL_ISSUER_ADDRESS!;

// Recomputes the expected admin_access HMAC and compares it to the cookie
// in constant time — a plain === would leak timing information about how
// many leading bytes matched.
function isValidAdminCookie(cookieValue: string | undefined): boolean {
  if (!cookieValue || !process.env.ADMIN_SECRET) return false;

  const expected = createHmac("sha256", process.env.ADMIN_SECRET)
    .update("admin")
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "hex");
  const cookieBuf = Buffer.from(cookieValue, "hex");

  if (expectedBuf.length !== cookieBuf.length) return false;
  return timingSafeEqual(expectedBuf, cookieBuf);
}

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

    const sourceTag = parseInt(process.env.XRPL_SOURCE_TAG ?? "0");
    const tagged = txs.filter((t: any) =>
      t.tx_json?.SourceTag === sourceTag ||
      t.tx?.SourceTag === sourceTag
    );

    const byType: Record<string, number> = {};
    const recent: Array<{ type: string; hash: string; date: string }> = [];

    for (const t of tagged as any[]) {
      const tx = t.tx_json ?? t.tx ?? t;
      const type = tx?.TransactionType ?? "Unknown";
      byType[type] = (byType[type] ?? 0) + 1;

      if (recent.length < 10) {
        const rippleEpoch = 946684800;
        const date = tx?.date
          ? new Date((tx.date + rippleEpoch) * 1000).toISOString()
          : "";
        recent.push({
          type,
          hash: t.hash ?? t.tx_json?.hash ?? "",
          date,
        });
      }
    }

    return { total: tagged.length, byType, recent };
  } finally {
    await client.disconnect();
  }
}

export async function GET(request: NextRequest) {
  try {
    // ── Auth: admin_access cookie set via /api/admin/login ───────────────
    if (!isValidAdminCookie(request.cookies.get("admin_access")?.value)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getSupabaseAdmin();

    const [
      { count: cellsSold },
      { count: totalTransactions },
      { count: confirmedTransactions },
      { count: pendingTransactions },
      { count: totalHolders },
      { count: waitlistCount },
      { data: recentMints },
      { data: artwork },
      xrplStats,
      orphanedPayments,
    ] = await Promise.all([
      db.from("cells").select("*", { count: "exact", head: true }),
      db.from("transactions").select("*", { count: "exact", head: true }),
      db.from("transactions").select("*", { count: "exact", head: true }).eq("status", "confirmed"),
      db.from("transactions").select("*", { count: "exact", head: true }).eq("status", "pending"),
      db.from("holders").select("*", { count: "exact", head: true }),
      db.from("waitlist").select("*", { count: "exact", head: true }),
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
      getOrphanedPayments(),
    ]);

    const totalTokens = artwork?.total_tokens ?? 5000;
    const percentageSold = ((cellsSold ?? 0) / totalTokens * 100).toFixed(2);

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
        waitlistCount: waitlistCount ?? 0,
        orphanedPayments: orphanedPayments.length,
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