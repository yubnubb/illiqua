import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Illiqua — Own a piece of Ominous Ripples",
  description:
    "A signed Shepard Fairey original, tokenized on the XRP Ledger. One million certificates. One painting. One ledger.",
};

export default function Home() {
  return (
    <main className="relative flex h-screen w-full flex-col justify-between overflow-hidden bg-[#0a0a08] px-10 py-9">

      {/* Ripple rings */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        {[200, 350, 500, 680, 860].map((size) => (
          <div
            key={size}
            className="absolute rounded-full border border-white/[0.05]"
            style={{
              width: size,
              height: size,
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
            }}
          />
        ))}
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between">
        <span
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="text-[13px] font-light tracking-[0.18em] text-white/90 uppercase"
        >
          Illiqua
        </span>
        <span
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="text-[11px] tracking-[0.12em] text-white/30 uppercase"
        >
          Patina Protocol · XRPL
        </span>
      </nav>

      {/* Hero */}
      <div className="relative z-10 text-center">
        <p
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="mb-7 text-[10px] tracking-[0.25em] text-white/28 uppercase"
        >
          Physical art · Fractional ownership · XRP Ledger
        </p>

        <h1
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
          className="text-[58px] font-light leading-[1.05] tracking-[-0.01em] text-white/92"
        >
          Own a piece of
          <br />
          <em className="text-white/40 italic">Ominous Ripples</em>
        </h1>

        <p
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
          className="mt-5 text-[17px] font-light tracking-[0.04em] text-white/35"
        >
          A signed Shepard Fairey original, tokenized.
          <br />
          One million certificates. One print. One ledger.
        </p>

        <div className="mt-9 flex items-center justify-center gap-4">
          <button
            style={{ fontFamily: "'DM Mono', monospace" }}
            className="rounded-[2px] bg-white/88 px-8 py-3 text-[11px] tracking-[0.2em] text-[#0a0a08] uppercase transition-colors hover:bg-white cursor-pointer"
          >
            Claim your piece
          </button>
          <button
            style={{ fontFamily: "'DM Mono', monospace" }}
            className="rounded-[2px] border border-white/15 px-8 py-3 text-[11px] tracking-[0.2em] text-white/35 uppercase transition-colors hover:border-white/35 hover:text-white/70 cursor-pointer"
          >
            Learn more
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-end justify-between">

        {/* Stats */}
        <div className="flex items-center">
          {[
            { num: "1,000,000", label: "Total certificates" },
            { num: "1 XRP", label: "Per certificate" },
            { num: "Ed. 388/500", label: "Signed original" },
          ].map((stat, i) => (
            <div key={stat.label} className="flex items-center">
              {i > 0 && (
                <div className="mx-8 h-10 w-px bg-white/8" />
              )}
              <div>
                <div
                  style={{ fontFamily: "'DM Mono', monospace" }}
                  className="text-[18px] tracking-[-0.02em] text-white/75"
                >
                  {stat.num}
                </div>
                <div
                  style={{ fontFamily: "'DM Mono', monospace" }}
                  className="mt-1 text-[9px] tracking-[0.18em] text-white/22 uppercase"
                >
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Artwork credit */}
        <div
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
          className="text-right text-[13px] italic leading-relaxed text-white/20"
        >
          Ominous Ripples
          <br />
          Shepard Fairey, 2025
          <br />
          <span
            style={{ fontFamily: "'DM Mono', monospace" }}
            className="not-italic text-[9px] tracking-[0.15em] uppercase border border-white/10 px-2 py-1 rounded-[2px] mt-1 inline-block"
          >
            Built on XRPL
          </span>
        </div>
      </div>
    </main>
  );
}