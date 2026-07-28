import type { Metadata } from "next";

const MONO = { fontFamily: "'DM Mono', monospace" };

export const metadata: Metadata = {
  title: "Illiqua Pitch Deck",
  description:
    "Illiqua — Charitable crowdfunding on the XRP Ledger. Making Waves Hackathon 2026.",
};

export default function DeckPage() {
  return (
    <main className="min-h-screen w-full flex flex-col bg-[#0a0a08]">

      {/* Top bar */}
      <div className="flex items-center justify-between border-b border-white/10 px-8 py-5">
        <span
          style={MONO}
          className="text-[11px] tracking-[0.3em] text-[#FFD700]/70 uppercase"
        >
          Illiqua
        </span>
        <a
          href="/"
          style={MONO}
          className="text-[11px] tracking-[0.15em] text-white/40 uppercase hover:text-white/70 transition-colors"
        >
          ← Back
        </a>
      </div>

      {/* Embed */}
      <div className="max-w-[1200px] mx-auto w-full px-6 py-8">
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 0,
            paddingTop: "56.25%",
            paddingBottom: 0,
            overflow: "hidden",
            borderRadius: "8px",
            willChange: "transform",
          }}
        >
          <iframe
            loading="lazy"
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              top: 0,
              left: 0,
              border: "none",
              padding: 0,
              margin: 0,
            }}
            src="https://www.canva.com/design/DAHP_6Mt3FM/bRmpPn4baU_j32ckX5QcaA/view?embed"
            allowFullScreen
            allow="fullscreen"
          />
        </div>
      </div>

      {/* Attribution */}
      <div className="text-center pb-8">
        <p style={MONO} className="text-[10px] text-white/20">
          Illiqua Pitch Deck · Making Waves Hackathon 2026 · Designed by Marian Brokelmann
        </p>
      </div>

    </main>
  );
}
