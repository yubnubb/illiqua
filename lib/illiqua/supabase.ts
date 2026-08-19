import { createClient } from "@supabase/supabase-js";

// Lazy client — only initialised at runtime, never at build time
export function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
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
  charity_wallet_address: string | null;
  broker_fee_bps: number | null;
  authorized_minter_tx_hash: string | null;
  authorized_minter_at: string | null;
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
