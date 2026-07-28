"use client";

import { useState, useEffect } from "react";

type BetaGateProps = {
  onUnlock: () => void;
  onCancel?: () => void;
};
export default function BetaGate({ onUnlock, onCancel }: BetaGateProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  // On mount, check if the httpOnly cookie already grants access.
  // If so, mark as unlocked so the next button click goes straight
  // to connect — but don't auto-trigger connect without user intent.
  useEffect(() => {
    fetch("/api/beta")
      .then((r) => r.json())
      .then((data) => {
        if (data.granted) onUnlock();
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, [onUnlock]);

  const handleSubmit = async () => {
    if (!password.trim() || loading) return;
    setLoading(true);
    setError(false);

    try {
      const res = await fetch("/api/beta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password.trim() }),
      });

      if (res.ok) {
        onUnlock();
      } else {
        setError(true);
        setShake(true);
        setTimeout(() => setShake(false), 500);
        setTimeout(() => setError(false), 3000);
        setPassword("");
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  if (checking) return null;

  const monoStyle = { fontFamily: "'DM Mono', monospace" };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-6">
      <div
        className={`relative w-full max-w-[480px] bg-[#0a0a08] border border-red-500/70 rounded-[4px] p-8 flex flex-col gap-6 ${shake ? "animate-pulse" : ""}`}
      >
        {/* Warning header */}
        <div className="flex flex-col gap-3">
          <div
            style={monoStyle}
            className="text-red-400 text-[12px] tracking-[0.3em] uppercase font-medium"
          >
            ⚠ Private Beta — Testnet Only
          </div>
          <div
            style={monoStyle}
            className="text-red-300/90 text-[13px] leading-relaxed"
          >
            Illiqua is currently in{" "}
            <span className="text-red-400 font-medium">private beta testing</span>{" "}
            on the XRP Ledger testnet. No real XRP or NFTs of monetary value are
            being transferred. This platform is{" "}
            <span className="text-red-400 font-medium">not live</span> and is
            restricted to authorised testers only.
          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-red-500/20" />

        {/* Password entry */}
        <div className="flex flex-col gap-3">
          <label
            style={monoStyle}
            className="text-white/40 text-[10px] tracking-[0.2em] uppercase"
          >
            Enter beta access password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="••••••••"
            autoFocus
            disabled={loading}
            className="bg-transparent border border-white/20 rounded-[2px] px-4 py-3 text-[14px] text-white/80 placeholder-white/20 outline-none focus:border-white/50 transition-colors disabled:opacity-50"
            style={monoStyle}
          />
          {error && (
            <p
              style={monoStyle}
              className="text-red-400 text-[11px] tracking-[0.05em]"
            >
              Incorrect password. Access denied.
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={loading || !password.trim()}
          style={monoStyle}
          className="bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-300 text-[11px] tracking-[0.2em] uppercase py-3 rounded-[2px] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? "Verifying..." : "Request Access"}
        </button>

        <a onClick={onCancel ? (e) => { e.preventDefault(); onCancel(); } : undefined} href={onCancel ? "#" : "/"} style={monoStyle} className="text-white/25 text-[10px] tracking-[0.15em] uppercase text-center hover:text-white/50 transition-colors cursor-pointer">
          ← Back to Offerings
        </a>
        {/* Footer */}
        <p
          style={monoStyle}
          className="text-white/20 text-[9px] tracking-[0.1em] text-center"
        >
          Illiqua · Patina Protocol · XRP Ledger Testnet
        </p>
      </div>
    </div>
  );
}