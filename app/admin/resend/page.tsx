"use client";

import { useState } from "react";

const MONO = { fontFamily: "'DM Mono', monospace" };
const EXPLORER_URL = process.env.NEXT_PUBLIC_XRPL_EXPLORER_URL ?? "https://testnet.xrpl.org";

type ResendResult = {
  nftTokenId: string;
  destinationWallet: string;
  offerTxHash: string;
  offerId: string;
  qrPng: string;
  deepLink: string;
};

export default function ResendOfferPage() {
  const [nftTokenId, setNftTokenId] = useState("");
  const [destinationWallet, setDestinationWallet] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResendResult | null>(null);

  const handleSubmit = async () => {
    if (!nftTokenId.trim() || !destinationWallet.trim()) {
      setError("Both fields are required");
      return;
    }

    setSubmitting(true);
    setError(null);
    setResult(null);

    try {
      const secret = new URLSearchParams(window.location.search).get("secret") ?? "";
      const res = await fetch(`/api/admin/resend-offer?secret=${encodeURIComponent(secret)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nftTokenId: nftTokenId.trim(),
          destinationWallet: destinationWallet.trim(),
        }),
      });

      if (res.status === 401) {
        setError("Unauthorized — invalid or missing admin secret");
        return;
      }

      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to resend offer");

      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to resend offer");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={MONO} className="min-h-screen bg-[#0a0a08] text-white px-6 md:px-8 py-10">
      <div className="max-w-[480px] mx-auto">

        {/* Header */}
        <div className="mb-10 border-b border-white/10 pb-6">
          <div className="text-[11px] tracking-[0.3em] text-[#FFD700]/80 uppercase mb-1">
            Illiqua · Patina Protocol
          </div>
          <h1 className="text-[22px] tracking-[0.05em] text-white/90">
            Resend Accept Offer
          </h1>
          <p className="text-[11px] text-white/30 mt-2 leading-relaxed">
            Manual recovery — resubmits the NFT sell offer on-ledger and generates
            a fresh Xaman QR code for the buyer to accept it.
          </p>
        </div>

        {/* Form */}
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-[10px] tracking-[0.2em] text-white/30 uppercase mb-2">
              NFT Token ID
            </label>
            <input
              type="text"
              value={nftTokenId}
              onChange={(e) => setNftTokenId(e.target.value)}
              placeholder="000800001234..."
              className="w-full bg-white/[0.03] border border-white/10 rounded-[2px] px-4 py-3 text-[12px] text-white/80 placeholder-white/20 outline-none focus:border-[#FFD700]/40 transition-colors"
            />
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.2em] text-white/30 uppercase mb-2">
              Destination Wallet
            </label>
            <input
              type="text"
              value={destinationWallet}
              onChange={(e) => setDestinationWallet(e.target.value)}
              placeholder="rXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
              className="w-full bg-white/[0.03] border border-white/10 rounded-[2px] px-4 py-3 text-[12px] text-white/80 placeholder-white/20 outline-none focus:border-[#FFD700]/40 transition-colors"
            />
          </div>

          {error && (
            <p className="text-red-400 text-[11px]">{error}</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-[#FFD700] text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase py-3.5 rounded-[2px] hover:bg-[#FFD700]/90 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {submitting ? "Resending..." : "Resend Offer"}
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className="mt-10 bg-white/[0.03] border border-[#FFD700]/30 rounded-[4px] p-6 flex flex-col items-center gap-4 text-center">
            <p className="text-[#FFD700] text-[11px] tracking-[0.15em] uppercase">
              Offer resent — ready to accept
            </p>

            <img
              src={result.qrPng}
              alt="Xaman accept offer QR code"
              className="w-[220px] h-[220px] bg-white rounded-[2px]"
            />

            <a
              href={result.deepLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#FFD700] text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase px-6 py-3.5 rounded-[2px] hover:bg-[#FFD700]/90 transition-colors cursor-pointer text-center"
            >
              Open in Xaman App
            </a>

            <div className="w-full text-left border-t border-white/10 pt-4 mt-2">
              <p className="text-[9px] text-white/25 uppercase tracking-[0.1em] mb-1">
                Offer ID
              </p>
              <p className="text-[10px] text-white/50 break-all mb-3">
                {result.offerId}
              </p>
              <p className="text-[9px] text-white/25 uppercase tracking-[0.1em] mb-1">
                Offer Tx Hash
              </p>
              <a
                href={`${EXPLORER_URL}/transactions/${result.offerTxHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] text-[#FFD700]/60 hover:text-[#FFD700] break-all transition-colors"
              >
                {result.offerTxHash}
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
