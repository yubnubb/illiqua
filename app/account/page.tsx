export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import AccountEmailForm from "@/components/account-email-form";
import CertificateLink from "@/components/certificate-link";
import AccountConnect from "@/components/account-connect";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

type AccountCell = {
  cell_number: number;
  grid_x: number;
  grid_y: number;
  nft_id: string | null;
  certificate_arweave_url: string | null;
  minted_at: string | null;
};

async function getAccount(wallet: string): Promise<{
  wallet: string;
  email: string | null;
  cells: AccountCell[];
} | null> {
  try {
    const db = getSupabaseAdmin();

    const { data: holder } = await db
      .from("holders")
      .select("email")
      .eq("wallet_address", wallet)
      .maybeSingle();

    // 'minted' = legacy pre-broker purchases. 'sold' = the broker model's
    // completed state, set by broker-accept. Both represent a real,
    // completed purchase — a cell still sitting at 'reserved' isn't owned
    // yet, so it's correctly excluded either way.
    const { data: cells, error } = await db
      .from("cells")
      .select("cell_number, grid_x, grid_y, nft_id, certificate_arweave_url, minted_at, sold_at")
      .eq("owner_wallet", wallet)
      .in("status", ["minted", "sold"])
      .order("cell_number", { ascending: true });

    if (error) throw error;

    // Reuse the existing minted_at field rather than touching the JSX
    // below — legacy cells already have minted_at set; broker-settled
    // cells only have sold_at, so fall back to that under the same name.
    const normalizedCells: AccountCell[] = (cells ?? []).map((c) => ({
      cell_number: c.cell_number,
      grid_x: c.grid_x,
      grid_y: c.grid_y,
      nft_id: c.nft_id,
      certificate_arweave_url: c.certificate_arweave_url,
      minted_at: c.minted_at ?? c.sold_at,
    }));

    return { wallet, email: holder?.email ?? null, cells: normalizedCells };
  } catch (error) {
    console.error("Account lookup error:", error);
    return null;
  }
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ wallet?: string }>;
}) {
  const { wallet } = await searchParams;
  const monoStyle = { fontFamily: "'DM Mono', monospace" };

  if (!wallet) {
    return (
      <main
        style={monoStyle}
        className="flex min-h-screen w-full items-center justify-center bg-[#0a0a08] px-4 md:px-10"
      >
        <AccountConnect />
      </main>
    );
  }

  const cookieStore = await cookies();
  const walletSession = cookieStore.get("wallet_session")?.value;

  if (!walletSession) {
    return (
      <main
        style={monoStyle}
        className="flex min-h-screen w-full items-center justify-center bg-[#0a0a08] px-4 md:px-10"
      >
        <AccountConnect />
      </main>
    );
  }

  if (walletSession !== wallet) {
    return (
      <main
        style={monoStyle}
        className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-[#0a0a08] px-4 md:px-10 text-center"
      >
        <p className="text-red-400/80 text-[14px] tracking-[0.1em] uppercase">
          This account is not connected
        </p>
        <AccountConnect />
      </main>
    );
  }

  const account = await getAccount(wallet);

  if (!account) {
    return (
      <main
        style={monoStyle}
        className="flex min-h-screen w-full items-center justify-center bg-[#0a0a08] px-4 md:px-10 text-center"
      >
        <p className="text-red-400/80 text-[14px] tracking-[0.1em] uppercase">
          Could not load account for this wallet
        </p>
      </main>
    );
  }

  return (
    <main style={monoStyle} className="min-h-screen w-full bg-[#0a0a08] px-4 md:px-10 py-9">
      <div className="flex justify-end mb-12">
        <span className="text-white/60 text-[11px] tracking-[0.05em]">
          {account.wallet.slice(0, 6)}...{account.wallet.slice(-4)}
        </span>
      </div>

      <div className="max-w-[900px] mx-auto flex flex-col gap-8">
        <h1
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
          className="text-[48px] md:text-[64px] font-light text-white/90"
        >
          Your account
        </h1>

        {!account.email && <AccountEmailForm walletAddress={account.wallet} />}

        <div>
          <p className="text-white/35 text-[11px] tracking-[0.15em] uppercase mb-4">
            Cells owned ({account.cells.length})
          </p>

          {account.cells.length === 0 ? (
            <p className="text-white/25 text-[11px]">
              No cells minted yet for this wallet.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {account.cells.map((cell) => (
                <div
                  key={cell.cell_number}
                  className="flex flex-col gap-2 border border-white/10 rounded-[4px] p-5 bg-[#141410]"
                >
                  <p className="text-white/85 text-[14px]">
                    Cell #{cell.cell_number.toString().padStart(4, "0")}
                  </p>
                  <p className="text-white/35 text-[11px] tracking-[0.05em] uppercase">
                    Grid position {cell.grid_x}, {cell.grid_y}
                  </p>
                  {cell.nft_id && (
                    <p className="text-white/25 text-[11px] break-all">
                      NFT {cell.nft_id}
                    </p>
                  )}
                  {cell.certificate_arweave_url && cell.minted_at && (
                    <CertificateLink
                      mintedAt={cell.minted_at}
                      certificateArweaveUrl={cell.certificate_arweave_url}
                    />
                  )}
                  {cell.minted_at && (
                    <p className="text-white/20 text-[11px] tracking-[0.05em] uppercase mt-1">
                      Minted {new Date(cell.minted_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}