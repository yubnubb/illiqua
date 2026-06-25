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
    process.env.SUPABASE_SERVICE_KEY!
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
  created_at: string;
};

export type Transaction = {
  id: string;
  wallet_address: string;
  cell_id: string;
  tx_hash: string | null;
  amount_xrp: number;
  status: "pending" | "confirmed" | "failed";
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

// Helper — get next available cell number
export async function getNextCellNumber(): Promise<number | null> {
  const db = getSupabaseAdmin();

  // Get artwork config to know the total cell limit
  const artwork = await getArtwork();
  if (!artwork) return null;

  const totalTokens = artwork.total_tokens;

  // Count how many cells are already sold
  const { count } = await db
    .from("cells")
    .select("*", { count: "exact", head: true });

  const sold = count ?? 0;

  // All cells claimed
  if (sold >= totalTokens) return null;

  // Find the next available cell number not already in the cells table
  // by checking which numbers are taken and finding the first gap
  const { data: soldCells } = await db
    .from("cells")
    .select("cell_number")
    .order("cell_number", { ascending: true });

  const soldSet = new Set((soldCells ?? []).map((c: { cell_number: number }) => c.cell_number));

  for (let i = 1; i <= totalTokens; i++) {
    if (!soldSet.has(i)) return i;
  }

  return null;
}

// Helper — get all cells owned by a wallet
export async function getCellsByWallet(walletAddress: string): Promise<Cell[]> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("cells")
    .select()
    .eq("owner_wallet", walletAddress)
    .order("cell_number");

  if (error) return [];
  return data as Cell[];
}

// Helper — get total sold count
export async function getTotalSold(): Promise<number> {
  const db = getSupabaseAdmin();
  const { count, error } = await db
    .from("cells")
    .select("*", { count: "exact", head: true })
    .not("owner_wallet", "is", null);

  if (error) return 0;
  return count ?? 0;
}

// Helper — create cell record on purchase
export async function createCell(
  cellNumber: number,
  walletAddress: string,
  nftId: string,
  arweaveUrl: string
): Promise<boolean> {
  const db = getSupabaseAdmin();
  const gridX = cellNumber % 1000;
  const gridY = Math.floor(cellNumber / 1000);

  const { error } = await db.from("cells").insert({
    cell_number: cellNumber,
    grid_x: gridX,
    grid_y: gridY,
    owner_wallet: walletAddress,
    nft_id: nftId,
    arweave_url: arweaveUrl,
    minted_at: new Date().toISOString(),
  });

  return !error;
}

// Helper — update holder stats
export async function upsertHolder(walletAddress: string): Promise<void> {
  const db = getSupabaseAdmin();
  const { data: existing } = await db
    .from("holders")
    .select()
    .eq("wallet_address", walletAddress)
    .single();

  if (existing) {
    await db
      .from("holders")
      .update({
        cells_owned: existing.cells_owned + 1,
        last_purchase: new Date().toISOString(),
      })
      .eq("wallet_address", walletAddress);
  } else {
    await db.from("holders").insert({
      wallet_address: walletAddress,
      cells_owned: 1,
      first_purchase: new Date().toISOString(),
      last_purchase: new Date().toISOString(),
    });
  }
}

// Helper — get artwork record
export async function getArtwork(): Promise<Artwork | null> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("artwork")
    .select()
    .eq("name", "Ominous Ripples")
    .single();

  if (error) return null;
  return data as Artwork;
}