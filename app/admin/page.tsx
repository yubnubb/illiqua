"use client";

import { useState, useEffect, useCallback, FormEvent } from "react";

type Stats = {
  cellsSold: number;
  totalTokens: number;
  percentageSold: string;
  totalTransactions: number;
  confirmedTransactions: number;
  pendingTransactions: number;
  totalHolders: number;
  waitlistCount: number;
  orphanedPayments: number;
};

type OrphanedPayment = {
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

type MintLog = {
  stage: string;
  mint_tx_hash: string;
  nft_token_id: string;
  destination_wallet: string;
  created_at: string;
};

type DashboardData = {
  sourceTag: number;
  artwork: {
    name: string;
    artist: string;
    edition_number: number;
    edition_size: number;
    total_tokens: number;
    grid_cols: number;
    grid_rows: number;
  } | null;
  stats: Stats;
  xrpl: {
    sourceTagTransactionCount: number;
    byType: Record<string, number>;
    recentTaggedTransactions: Array<{ type: string; hash: string; date: string }>;
  };
  recentMints: MintLog[];
  timestamp: string;
};

const MONO = { fontFamily: "'DM Mono', monospace" };
const REFRESH_INTERVAL = 10000;
const EXPLORER_URL = process.env.NEXT_PUBLIC_XRPL_EXPLORER_URL ?? "https://testnet.xrpl.org";
const EXPLORER_NETWORK_LABEL = EXPLORER_URL.includes("testnet") ? "testnet" : "mainnet";

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [orphanedPayments, setOrphanedPayments] = useState<OrphanedPayment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [pulse, setPulse] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const [res, orphanedRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/orphaned-payments"),
      ]);
      if (res.status === 401 || orphanedRes.status === 401) {
        setNeedsLogin(true);
        return;
      }
      const json = await res.json();
      if (json.success) {
        setData(json);
        setLastUpdated(new Date().toLocaleTimeString());
        setPulse(true);
        setTimeout(() => setPulse(false), 500);
      }

      const orphanedJson = await orphanedRes.json();
      if (orphanedJson.success) {
        setOrphanedPayments(orphanedJson.orphanedPayments);
      }
    } catch (e) {
      setError("Failed to fetch stats");
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchStats]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim() || loggingIn) return;
    setLoggingIn(true);
    setLoginError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password.trim() }),
      });

      if (res.ok) {
        window.location.reload();
      } else {
        setLoginError("Invalid password");
        setPassword("");
      }
    } catch {
      setLoginError("Failed to log in");
    } finally {
      setLoggingIn(false);
    }
  };

  if (needsLogin) {
    return (
      <div className="min-h-screen bg-[#0a0a08] flex items-center justify-center px-6" style={MONO}>
        <form
          onSubmit={handleLogin}
          className="w-full max-w-[380px] bg-white/[0.03] border border-white/10 rounded-[4px] p-8 flex flex-col gap-5"
        >
          <div>
            <div className="text-[11px] tracking-[0.3em] text-[#FFD700]/80 uppercase mb-1">
              Illiqua · Patina Protocol
            </div>
            <h1 className="text-[18px] tracking-[0.05em] text-white/90">
              Admin Login
            </h1>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-[0.2em] text-white/30 uppercase">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              disabled={loggingIn}
              className="bg-transparent border border-white/15 rounded-[2px] px-4 py-3 text-[14px] text-white/80 placeholder-white/20 outline-none focus:border-white/40 transition-colors disabled:opacity-50"
            />
          </div>

          {loginError && (
            <p className="text-red-400 text-[11px] tracking-[0.05em]">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loggingIn || !password.trim()}
            className="bg-white/90 text-[#0a0a08] text-[12px] tracking-[0.2em] uppercase py-3 rounded-[2px] hover:bg-white transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loggingIn ? "Verifying..." : "Log In"}
          </button>
        </form>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0a0a08] flex items-center justify-center">
        <p style={MONO} className="text-red-400 text-sm">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0a0a08] flex items-center justify-center">
        <div className="w-4 h-4 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
      </div>
    );
  }

  const { stats, artwork, recentMints, sourceTag, xrpl } = data;

  return (
    <div className="min-h-screen bg-[#0a0a08] text-white px-8 py-10" style={MONO}>

      {/* Header */}
      <div className="flex items-center justify-between mb-10 border-b border-white/10 pb-6">
        <div>
          <div className="text-[11px] tracking-[0.3em] text-[#FFD700]/80 uppercase mb-1">
            Illiqua · Patina Protocol
          </div>
          <h1 className="text-[22px] tracking-[0.05em] text-white/90">
            Admin Dashboard
          </h1>
        </div>
        <div className="text-right">
          <div className="text-[10px] tracking-[0.2em] text-white/30 uppercase">
            Source Tag
          </div>
          <div className={`text-[14px] text-[#FFD700] transition-opacity ${pulse ? "opacity-50" : "opacity-100"}`}>
            {sourceTag}
          </div>
          <div className="text-[9px] text-white/20 mt-1">
            Updated {lastUpdated}
          </div>
        </div>
      </div>

      {/* Artwork info */}
      {artwork && (
        <div className="mb-8 bg-white/[0.03] border border-white/10 rounded-[4px] p-5">
          <div className="text-[10px] tracking-[0.2em] text-white/30 uppercase mb-3">Active Artwork</div>
          <div className="text-[18px] italic text-white/90" style={{ fontFamily: "Georgia, serif" }}>
            {artwork.name}
          </div>
          <div className="text-[11px] text-white/40 mt-1 tracking-[0.1em]">
            {artwork.artist.toUpperCase()} · EDITION {artwork.edition_number} OF {artwork.edition_size} · {artwork.grid_cols}×{artwork.grid_rows} GRID
          </div>
        </div>
      )}

      {/* XRPL SourceTag stats */}
      <div className="mb-8 bg-[#FFD700]/5 border border-[#FFD700]/30 rounded-[4px] p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="text-[10px] tracking-[0.2em] text-[#FFD700]/60 uppercase mb-1">
              XRPL On-Chain Transactions
            </div>
            <div className="text-[10px] text-white/25 tracking-[0.1em]">
              SourceTag {sourceTag} · Live from {EXPLORER_NETWORK_LABEL}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[48px] leading-none text-[#FFD700] font-bold">
              {xrpl.sourceTagTransactionCount}
            </div>
            <div className="text-[10px] text-[#FFD700]/40 tracking-[0.1em] uppercase mt-1">
              Total Tagged Txns
            </div>
          </div>
        </div>

        {/* Breakdown by type */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          {Object.entries(xrpl.byType).map(([type, count]) => (
            <div key={type} className="bg-black/20 rounded-[2px] p-3">
              <div className="text-[9px] text-white/30 uppercase tracking-[0.1em] mb-1">
                {type.replace("NFToken", "NFT ")}
              </div>
              <div className="text-[24px] text-white/70 leading-none">{count}</div>
            </div>
          ))}
        </div>

        {/* Recent tagged transactions */}
        {xrpl.recentTaggedTransactions.length > 0 && (
          <div className="border-t border-white/10 pt-4">
            <div className="text-[10px] text-white/30 uppercase tracking-[0.1em] mb-3">
              Recent Tagged Transactions
            </div>
            <div className="flex flex-col gap-2">
              {xrpl.recentTaggedTransactions.map((tx, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] text-[#FFD700]/60 border border-[#FFD700]/20 px-2 py-0.5 rounded-[2px]">
                      {tx.type.replace("NFToken", "NFT ")}
                    </span>
                    {tx.hash ? (
                      <a
                        href={`${EXPLORER_URL}/transactions/${tx.hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[9px] text-white/30 hover:text-white/70 transition-colors font-mono"
                      >
                        {tx.hash.slice(0, 12)}...{tx.hash.slice(-8)}
                      </a>
                    ) : (
                      <span className="text-[9px] text-white/20">—</span>
                    )}
                  </div>
                  <span className="text-[9px] text-white/20">
                    {tx.date ? new Date(tx.date).toLocaleTimeString() : ""}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {[
          { label: "Cells Sold",      value: stats.cellsSold.toLocaleString(),          sub: `of ${stats.totalTokens.toLocaleString()}` },
          { label: "Revealed",        value: `${stats.percentageSold}%`,                sub: "of artwork" },
          { label: "Confirmed Txns",  value: stats.confirmedTransactions.toLocaleString(), sub: `${stats.pendingTransactions} pending` },
          { label: "Holders",         value: stats.totalHolders.toLocaleString(),        sub: "unique wallets" },
          { label: "Waitlist",        value: stats.waitlistCount.toLocaleString(),       sub: "emails captured" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white/[0.03] border border-white/10 rounded-[4px] p-5">
            <div className="text-[10px] tracking-[0.2em] text-white/30 uppercase mb-2">
              {stat.label}
            </div>
            <div className="text-[28px] text-white/90 leading-none mb-1">
              {stat.value}
            </div>
            <div className="text-[10px] text-white/25">
              {stat.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Orphaned payments health check */}
      <div className="mb-8 bg-white/[0.03] border border-white/10 rounded-[4px] p-5">
        <div className="text-[10px] tracking-[0.2em] text-white/30 uppercase mb-4">
          Orphaned Payments
        </div>

        {orphanedPayments === null ? (
          <p className="text-white/20 text-[11px]">Checking...</p>
        ) : orphanedPayments.length === 0 ? (
          <p className="text-green-400/80 text-[12px]">
            ✓ No orphaned payments — all confirmed payments have minted cells
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-[#FFD700] text-[12px] tracking-[0.05em]">
              ⚠ {orphanedPayments.length} payment{orphanedPayments.length === 1 ? "" : "s"} need review
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-[9px] text-white/30 uppercase tracking-[0.1em] pb-2 pr-4 font-normal">Wallet</th>
                    <th className="text-[9px] text-white/30 uppercase tracking-[0.1em] pb-2 pr-4 font-normal">Payment Time</th>
                    <th className="text-[9px] text-white/30 uppercase tracking-[0.1em] pb-2 pr-4 font-normal">Amount</th>
                    <th className="text-[9px] text-white/30 uppercase tracking-[0.1em] pb-2 pr-4 font-normal">Cell Status</th>
                    <th className="text-[9px] text-white/30 uppercase tracking-[0.1em] pb-2 font-normal">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {orphanedPayments.map((p, i) => (
                    <tr key={i} className="border-b border-white/5 last:border-0">
                      <td className="text-[10px] text-white/60 py-2 pr-4">
                        {p.wallet_address.slice(0, 8)}...{p.wallet_address.slice(-6)}
                      </td>
                      <td className="text-[10px] text-white/40 py-2 pr-4">
                        {new Date(p.payment_time).toLocaleString()}
                      </td>
                      <td className="text-[10px] text-white/40 py-2 pr-4">
                        {p.amount_xrp} XRP
                      </td>
                      <td className="text-[10px] py-2 pr-4">
                        <span className="text-red-400/80">
                          {p.cell_status ?? "no cell"}
                        </span>
                      </td>
                      <td className="text-[10px] text-[#FFD700]/70 py-2 tracking-[0.05em] uppercase">
                        Manual review required
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="mb-8 bg-white/[0.03] border border-white/10 rounded-[4px] p-5">
        <div className="flex justify-between items-center mb-3">
          <div className="text-[10px] tracking-[0.2em] text-white/30 uppercase">Reveal Progress</div>
          <div className="text-[11px] text-[#FFD700]/70">{stats.percentageSold}% revealed</div>
        </div>
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#FFD700] transition-all duration-1000"
            style={{ width: `${stats.percentageSold}%` }}
          />
        </div>
        <div className="flex justify-between mt-2">
          <div className="text-[9px] text-white/20">0</div>
          <div className="text-[9px] text-white/20">{stats.totalTokens.toLocaleString()}</div>
        </div>
      </div>

      {/* Recent mints */}
      <div className="bg-white/[0.03] border border-white/10 rounded-[4px] p-5">
        <div className="text-[10px] tracking-[0.2em] text-white/30 uppercase mb-4">
          Recent Mints — XRPL Testnet
        </div>
        {recentMints.length === 0 ? (
          <p className="text-white/20 text-[11px]">No mints yet</p>
        ) : (
          <div className="flex flex-col gap-3">
            {recentMints.map((mint, i) => (
              <div key={i} className="border-b border-white/5 pb-3 last:border-0 last:pb-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="text-[10px] text-white/50 tracking-[0.05em]">
                    {mint.destination_wallet.slice(0, 8)}...{mint.destination_wallet.slice(-6)}
                  </div>
                  <div className="text-[9px] text-white/25">
                    {new Date(mint.created_at).toLocaleTimeString()}
                  </div>
                </div>
                <a
                  href={`${EXPLORER_URL}/transactions/${mint.mint_tx_hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[9px] text-[#FFD700]/40 hover:text-[#FFD700]/80 transition-colors break-all"
                >
                  {mint.mint_tx_hash}
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live indicator */}
      <div className="mt-6 flex items-center gap-2 justify-center">
        <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
        <span className="text-[9px] text-white/20 tracking-[0.2em] uppercase">
          Live · Refreshing every 10s · SourceTag {sourceTag}
        </span>
      </div>

    </div>
  );
}