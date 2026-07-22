import { createClient } from "@supabase/supabase-js";

// Lazy clients — only initialised at runtime, never at build time
export function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

// Types
export type Cell = {
  id: string;
  cell_number: number;
  grid_x: number;
  grid_y: number;
  owner_wallet: string | null;
  nft_id: string | null;
  minted_at: string | null;
  arweave_url: string | null;
  status: "reserved" | "minted" | null;
  created_at: string;
};

export type Transaction = {
  id: string;
  wallet_address: string;
  cell_id: string | null;
  tx_hash: string | null;
  amount_xrp: number;
  status: "pending" | "confirmed" | "failed";
  cell_data: Record<string, unknown> | null;
  nft_data: Record<string, unknown> | null;
  created_at: string;
};

export type Artwork = {
  id: string;
  name: string;
  artist: string;
  edition_size: number;
  edition_number: number;
  total_tokens: number;
  grid_size: number;
  grid_cols: number;
  grid_rows: number;
  width_inches: number | null;
  height_inches: number | null;
  price_per_token_xrp: number | null;
  slug: string | null;
  subdomain: string | null;
  status: string | null;
  arweave_master_url: string | null;
  gold_mask_url: string | null;
  gallery_name: string | null;
  gallery_location: string | null;
  appraised_value: number | null;
  created_at: string;
};

export type Certificate = {
  id: string;
  cell_id: string;
  wallet_address: string;
  nft_token_id: string | null;
  xrpl_tx_hash: string | null;
  metadata_arweave_url: string | null;
  image_arweave_url: string | null;
  issued_at: string;
};

export type Holder = {
  id: string;
  wallet_address: string;
  email: string | null;
  cells_owned: number;
  first_purchase: string | null;
  last_purchase: string | null;
  created_at: string;
};

// ── Cell reservation (race condition prevention) ──────────────────────────────
// Atomically claims a cell number BEFORE minting on XRPL.
// The unique constraint on cell_number means only one request can succeed —
// any concurrent request for the same cell will get a conflict error immediately.
// Returns the reserved cell's id on success, null if already taken.
export async function reserveCell(
  cellNumber: number,
  walletAddress: string,
  gridCols: number,
  gridRows: number
): Promise<string | null> {
  const db = getSupabaseAdmin();
  const gridX = (cellNumber - 1) % gridCols;
  const gridY = Math.floor((cellNumber - 1) / gridCols);

  const { data, error } = await db
    .from("cells")
    .insert({
      cell_number: cellNumber,
      grid_x: gridX,
      grid_y: gridY,
      owner_wallet: walletAddress,
      status: "reserved",
    })
    .select("id")
    .single();

  if (error) {
    // Unique constraint violation = cell already taken
    console.error(`reserveCell failed for cell ${cellNumber}:`, error.message);
    return null;
  }

  return data?.id ?? null;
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

// Releases a reservation if minting failed — makes cell available again
export async function releaseCell(cellNumber: number): Promise<void> {
  const db = getSupabaseAdmin();
  await db
    .from("cells")
    .delete()
    .eq("cell_number", cellNumber)
    .eq("status", "reserved");
  console.log(`Released reservation for cell ${cellNumber}`);
}

// ── Cell number resolution ────────────────────────────────────────────────────

// Get next available cell number — reads limit from artwork record
export async function getNextCellNumber(): Promise<number | null> {
  const db = getSupabaseAdmin();
  const artwork = await getArtwork();
  if (!artwork) return null;

  const totalTokens = artwork.total_tokens;

  // Find the lowest cell number not already in the cells table
  // (including reserved cells — don't give out cells being minted right now)
  const { data: takenCells } = await db
    .from("cells")
    .select("cell_number")
    .order("cell_number", { ascending: true });

  const takenSet = new Set(
    (takenCells ?? []).map((c: { cell_number: number }) => c.cell_number)
  );

  for (let i = 1; i <= totalTokens; i++) {
    if (!takenSet.has(i)) return i;
  }

  return null; // All cells claimed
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

export type OrphanedPayment = {
  wallet_address: string;
  tx_hash: string | null;
  amount_xrp: number;
  payment_status: string;
  payment_time: string;
  cell_number: number | null;
  cell_status: string | null;
  nft_id: string | null;
  offer_id: string | null;
};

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
