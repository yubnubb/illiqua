"use client";

import { useState, useEffect, useCallback } from "react";

type Stats = {
  cellsSold: number;
  totalTokens: number;
  percentageSold: string;
  totalTransactions: number;
  confirmedTransactions: number;
  pendingTransactions: number;
  totalHolders: number;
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
  recentMints: MintLog[];
  timestamp: string;
};

const MONO = { fontFamily: "'DM Mono', monospace" };
const REFRESH_INTERVAL = 10000; // 10 seconds

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [pulse, setPulse] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.status === 401) {
        setError("Unauthorized — beta access required");
        return;
      }
      const json = await res.json();
      if (json.success) {
        setData(json);
        setLastUpdated(new Date().toLocaleTimeString());
        setPulse(true);
        setTimeout(() => setPulse(false), 500);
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

  const { stats, artwork, recentMints, sourceTag } = data;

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

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Cells Sold", value: stats.cellsSold.toLocaleString(), sub: `of ${stats.totalTokens.toLocaleString()}` },
          { label: "Revealed", value: `${stats.percentageSold}%`, sub: "of artwork" },
          { label: "Confirmed Txns", value: stats.confirmedTransactions.toLocaleString(), sub: `${stats.pendingTransactions} pending` },
          { label: "Holders", value: stats.totalHolders.toLocaleString(), sub: "unique wallets" },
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
                  href={`https://testnet.xrpl.org/transactions/${mint.mint_tx_hash}`}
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