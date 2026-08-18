import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Cell, Artwork, OrphanedPayment } from "@/lib/illiqua/supabase";

export function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}



// ── Cell reservation (race condition prevention) ──────────────────────────────
// Claims a LISTED cell for a buyer. Under the old model this worked by
// INSERTing a new row and relying on the unique constraint on cell_number
// to catch collisions — that only worked because a cell's row didn't
// exist until a buyer showed up. Now the charity's batch mint creates
// every row in 'listed' status ahead of any buyer, so the atomicity has
// to come from a conditional UPDATE instead. Postgres still guarantees
// only one concurrent request wins — via row-level locking on the UPDATE
// — same protection, different mechanism.
export async function reserveCell(
  cellNumber: number,
  walletAddress: string
): Promise<string | null> {
  const db = getSupabaseAdmin();

  const { data, error } = await db
    .from("cells")
    .update({
      status: "reserved",
      owner_wallet: walletAddress,
      reserved_at: new Date().toISOString(),
    })
    .eq("cell_number", cellNumber)
    .eq("status", "listed")
    .select("id")
    .maybeSingle();

  if (error) {
    console.error(`reserveCell failed for cell ${cellNumber}:`, error.message);
    return null;
  }

  // No row matched — either this cell doesn't exist yet (the charity
  // hasn't minted it) or it's already reserved/sold by someone else.
  if (!data) return null;

  return data.id;
}

// Reverts a reservation back to 'listed' — NOT a delete. The cell number
// still corresponds to a real, permanently minted NFT sitting in the
// charity's wallet with a live sell offer on-chain. Deleting the row
// would just make Illiqua's database forget about real state that still
// exists and is still for sale.
export async function releaseCell(cellNumber: number): Promise<void> {
  const db = getSupabaseAdmin();
  await db
    .from("cells")
    .update({ status: "listed", owner_wallet: null, reserved_at: null })
    .eq("cell_number", cellNumber)
    .eq("status", "reserved");
  console.log(`Released reservation for cell ${cellNumber}, reverted to listed`);
}

// ── Cell number resolution ────────────────────────────────────────────────────
// Finds the lowest available cell directly via query. No longer loops
// through every possible number in application code — 'listed' cells
// already exist as real rows, so this is a direct, efficient lookup
// instead of scanning 1..totalTokens checking for absence.
export async function getNextCellNumber(): Promise<number | null> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("cells")
    .select("cell_number")
    .eq("status", "listed")
    .order("cell_number", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;
  return data.cell_number;
}

// Helper — get all cells owned by a wallet
export async function getCellsByWallet(walletAddress: string): Promise<Cell[]> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("cells")
    .select()
    .eq("owner_wallet", walletAddress)
    .eq("status", "minted")
    .order("cell_number");

  if (error) return [];
  return data as Cell[];
}

// Helper — get total sold count (confirmed mints only)
export async function getTotalSold(): Promise<number> {
  const db = getSupabaseAdmin();
  const { count, error } = await db
    .from("cells")
    .select("*", { count: "exact", head: true })
    .eq("status", "minted");

  if (error) return 0;
  return count ?? 0;
}

// Helper — update holder stats
export async function upsertHolder(walletAddress: string): Promise<void> {
  const db = getSupabaseAdmin();

  // Count actual minted cells for this wallet
  const { count } = await db
    .from("cells")
    .select("*", { count: "exact", head: true })
    .eq("owner_wallet", walletAddress)
    .eq("status", "minted");

  const cellsOwned = count ?? 1;

  const { data: existing } = await db
    .from("holders")
    .select()
    .eq("wallet_address", walletAddress)
    .single();

  if (existing) {
    await db
      .from("holders")
      .update({
        cells_owned: cellsOwned,
        last_purchase: new Date().toISOString(),
      })
      .eq("wallet_address", walletAddress);
  } else {
    await db.from("holders").insert({
      wallet_address: walletAddress,
      cells_owned: cellsOwned,
      first_purchase: new Date().toISOString(),
      last_purchase: new Date().toISOString(),
    });
  }
}

// Health check — confirmed payments with no matching minted cell.
// Mirrors a LEFT JOIN transactions -> cells: a confirmed payment is orphaned
// if the wallet has no cell at all, or its cell never made it past "reserved".
export async function getOrphanedPayments(): Promise<OrphanedPayment[]> {
  const db = getSupabaseAdmin();

  const { data: transactions } = await db
    .from("transactions")
    .select("wallet_address, tx_hash, amount_xrp, status, created_at")
    .eq("status", "confirmed")
    .order("created_at", { ascending: false });

  const wallets = [...new Set((transactions ?? []).map((t) => t.wallet_address))];

  type CellRow = {
    owner_wallet: string;
    cell_number: number;
    status: string | null;
    nft_id: string | null;
    offer_id: string | null;
  };

  let cells: CellRow[] = [];
  if (wallets.length > 0) {
    const { data } = await db
      .from("cells")
      .select("owner_wallet, cell_number, status, nft_id, offer_id")
      .in("owner_wallet", wallets);
    cells = data ?? [];
  }

  const cellsByWallet = new Map<string, CellRow[]>();
  for (const c of cells) {
    const list = cellsByWallet.get(c.owner_wallet) ?? [];
    list.push(c);
    cellsByWallet.set(c.owner_wallet, list);
  }

  const orphaned: OrphanedPayment[] = [];

  for (const t of transactions ?? []) {
    const walletCells = cellsByWallet.get(t.wallet_address) ?? [];

    if (walletCells.length === 0) {
      orphaned.push({
        wallet_address: t.wallet_address,
        tx_hash: t.tx_hash,
        amount_xrp: t.amount_xrp,
        payment_status: t.status,
        payment_time: t.created_at,
        cell_number: null,
        cell_status: null,
        nft_id: null,
        offer_id: null,
      });
      continue;
    }

    for (const c of walletCells) {
      if (c.nft_id === null || c.status === "reserved") {
        orphaned.push({
          wallet_address: t.wallet_address,
          tx_hash: t.tx_hash,
          amount_xrp: t.amount_xrp,
          payment_status: t.status,
          payment_time: t.created_at,
          cell_number: c.cell_number,
          cell_status: c.status,
          nft_id: c.nft_id,
          offer_id: c.offer_id,
        });
      }
    }
  }

  return orphaned;
}

// Helper — get artwork record
export async function getArtwork(): Promise<Artwork | null> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("artwork")
    .select()
    .eq("slug", "ominous-ripples")
    .single();

  if (error) return null;
  return data as Artwork;
}

// Confirms a previously reserved cell with NFT details after successful mint
export async function confirmCell(
  cellNumber: number,
  nftId: string,
  arweaveUrl: string,
  offerId: string,
  certificateArweaveUrl: string,
  pricePaidXrp: number = 1
): Promise<boolean> {
  const db = getSupabaseAdmin();
  const { error } = await db
    .from("cells")
    .update({
      nft_id: nftId,
      arweave_url: arweaveUrl,
      offer_id: offerId,
      certificate_arweave_url: certificateArweaveUrl,
      price_paid_xrp: pricePaidXrp,
      status: "minted",
      minted_at: new Date().toISOString(),
    })
    .eq("cell_number", cellNumber)
    .eq("status", "reserved");

  if (error) {
    console.error(`confirmCell failed for cell ${cellNumber}:`, error.message);
    return false;
  }
  return true;
}