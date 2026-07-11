"use client";

import { useState } from "react";

export default function AccountEmailForm({ walletAddress }: { walletAddress: string }) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/holders/update-email", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress, email }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to save email");

      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save email");
    } finally {
      setSubmitting(false);
    }
  };

  if (saved) {
    return (
      <p className="text-white/40 text-[10px] tracking-[0.1em] uppercase">
        Email saved
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3 border border-white/10 rounded-[4px] p-4 md:p-5 bg-[#141410]">
      <p className="text-white/50 text-[10px] tracking-[0.15em] uppercase">
        Add an email to get updates on your cells
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="flex-1 bg-transparent border border-white/15 rounded-[2px] px-4 py-2.5 text-[12px] text-white/80 placeholder-white/25 outline-none focus:border-white/40 transition-colors"
        />
        <button
          onClick={submit}
          disabled={submitting || !email}
          className="bg-white/90 text-[#0a0a08] text-[11px] tracking-[0.15em] uppercase px-5 rounded-[2px] hover:bg-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? "Saving..." : "Save"}
        </button>
      </div>
      {error && <p className="text-red-400/80 text-[11px]">{error}</p>}
    </div>
  );
}
