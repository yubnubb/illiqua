import type { Metadata } from "next";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export const metadata: Metadata = {
  title: "Marketplace — Illiqua",
  description:
    "Illiqua's secondary marketplace for Patina Protocol certificates — planned for a later phase of the roadmap.",
};

export default function MarketplacePage() {
  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-10 py-20 min-h-[70vh]">
        <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/70 uppercase mb-10">
          Illiqua · Marketplace
        </p>

        <h1 style={SERIF} className="text-[48px] md:text-[64px] italic font-light leading-[1.1] text-[#f5f0e8] max-w-[800px]">
          Marketplace
        </h1>

        <p style={MONO} className="mt-8 text-[15px] text-white/40 leading-relaxed max-w-[560px]">
          Planned for a later phase of the roadmap. Certificate holders will eventually be
          able to buy, sell, and trade their cells here directly.
        </p>
      </section>

    </main>
  );
}
