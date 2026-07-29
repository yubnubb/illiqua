import "server-only";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

export type MintLogStage =
  | "mint_submitted"
  | "mint_succeeded"
  | "mint_failed"
  | "offer_succeeded"
  | "offer_failed_orphaned_nft"
  | "cell_record_failed";

export type MintLogEntry = {
  stage: MintLogStage;
  destinationWallet: string;
  cellNumber?: number;
  mintTxHash?: string;
  nftTokenId?: string;
  offerTxHash?: string;
  offerId?: string;
  error?: string;
};

// Writes a structured log entry to Supabase so mint pipeline failures
// (especially orphaned NFTs — minted but never delivered) are queryable
// instead of disappearing into Vercel's console output.
export async function logMintEvent(entry: MintLogEntry): Promise<void> {
  try {
    const db = getSupabaseAdmin();
    await db.from("mint_logs").insert({
      stage: entry.stage,
      destination_wallet: entry.destinationWallet,
      cell_number: entry.cellNumber ?? null,
      mint_tx_hash: entry.mintTxHash ?? null,
      nft_token_id: entry.nftTokenId ?? null,
      offer_tx_hash: entry.offerTxHash ?? null,
      offer_id: entry.offerId ?? null,
      error: entry.error ?? null,
    });
  } catch (e) {
    // Logging must never break the mint flow itself — fall back to console
    console.error("Failed to write mint log:", e, entry);
  }

  // Always also console.log for real-time visibility in Vercel logs
  if (entry.stage.includes("failed") || entry.stage.includes("orphaned")) {
    console.error(`[MINT:${entry.stage}]`, entry);
  } else {
    console.log(`[MINT:${entry.stage}]`, entry);
  }
}

// Fetch recent mint logs, most recent first — useful for an admin recovery view
export async function getRecentMintLogs(limit: number = 50) {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("mint_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return [];
  return data;
}

// Fetch only the orphaned NFTs — minted but offer creation failed.
// These need manual recovery (resend a sell offer for the nftTokenId).
export async function getOrphanedMints() {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("mint_logs")
    .select("*")
    .eq("stage", "offer_failed_orphaned_nft")
    .order("created_at", { ascending: false });

  if (error) return [];
  return data;
}