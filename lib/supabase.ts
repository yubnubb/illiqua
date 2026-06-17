import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!;

// Public client — safe for frontend use
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Admin client — server side only, never expose to frontend
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// Types
export type Cell = {
  id: string;
  cell_number: number;
  grid_x: number;
  grid_y: number;
  owner_wallet: string | null;
  nft_id: string | null;
  minted_at: string | null;
  ipfs_url: string | null;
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
  ipfs_master_url: string | null;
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
  metadata_ipfs_url: string | null;
  image_ipfs_url: string | null;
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

// Helper — get next available cell
export async function getNextAvailableCell(): Promise<Cell | null> {
  const { data, error } = await supabaseAdmin
    .from("cells")
    .select()
    .is("owner_wallet", null)
    .order("cell_number")
    .limit(1)
    .single();

  if (error) return null;
  return data as Cell;
}

// Helper — get all cells owned by a wallet
export async function getCellsByWallet(walletAddress: string): Promise<Cell[]> {
  const { data, error } = await supabaseAdmin
    .from("cells")
    .select()
    .eq("owner_wallet", walletAddress)
    .order("cell_number");

  if (error) return [];
  return data as Cell[];
}

// Helper — get total sold count
export async function getTotalSold(): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from("cells")
    .select("*", { count: "exact", head: true })
    .not("owner_wallet", "is", null);

  if (error) return 0;
  return count ?? 0;
}

// Helper — assign cell to wallet after purchase
export async function assignCell(
  cellId: string,
  walletAddress: string,
  nftId: string,
  ipfsUrl: string
): Promise<boolean> {
  const { error } = await supabaseAdmin
    .from("cells")
    .update({
      owner_wallet: walletAddress,
      nft_id: nftId,
      ipfs_url: ipfsUrl,
      minted_at: new Date().toISOString(),
    })
    .eq("id", cellId);

  return !error;
}

// Helper — update holder stats
export async function upsertHolder(walletAddress: string): Promise<void> {
  const { data: existing } = await supabaseAdmin
    .from("holders")
    .select()
    .eq("wallet_address", walletAddress)
    .single();

  if (existing) {
    await supabaseAdmin
      .from("holders")
      .update({
        cells_owned: existing.cells_owned + 1,
        last_purchase: new Date().toISOString(),
      })
      .eq("wallet_address", walletAddress);
  } else {
    await supabaseAdmin.from("holders").insert({
      wallet_address: walletAddress,
      cells_owned: 1,
      first_purchase: new Date().toISOString(),
      last_purchase: new Date().toISOString(),
    });
  }
}