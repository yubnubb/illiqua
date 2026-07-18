const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

// ── Real numbers, computed rather than hardcoded ──────────────────────────
const GRID_COLS = 400;
const GRID_ROWS = 250;
const TOTAL_CELLS = GRID_COLS * GRID_ROWS; // 100,000
const PRICE_XRP = Number(process.env.NEXT_PUBLIC_TOKEN_PRICE_XRP ?? 2);
const CHARITY_SHARE = 0.8;
const PLATFORM_SHARE = 0.2;
const ROYALTY_PERCENT = 3;
const TOTAL_MOBILIZED_XRP = TOTAL_CELLS * PRICE_XRP;
const CHARITY_XRP = TOTAL_MOBILIZED_XRP * CHARITY_SHARE;
const PLATFORM_XRP = TOTAL_MOBILIZED_XRP * PLATFORM_SHARE;

const HOW_IT_WORKS = [
  {
    num: "01",
    title: "Donate",
    desc: "A signed original print is donated to a charity or museum partner. It is held, insured, and authenticated.",
  },
  {
    num: "02",
    title: "Grid",
    desc: `The print is mapped to a precise ${GRID_COLS} x ${GRID_ROWS} grid by the Patina Protocol — ${TOTAL_CELLS.toLocaleString()} cells, each a fractional claim.`,
  },
  {
    num: "03",
    title: "Mint",
    desc: `Each cell is minted as an individual certificate on the XRP Ledger at ${PRICE_XRP} XRP, sold to collectors and supporters.`,
  },
  {
    num: "04",
    title: "Reveal",
    desc: "As cells sell, a gold mask lifts in the public gallery, revealing the artwork piece by piece in real time.",
  },
  {
    num: "05",
    title: "Trade",
    desc: `Certificates can be held or resold. A ${ROYALTY_PERCENT}% royalty on every secondary trade is routed automatically via native XRPL TransferFee.`,
  },
];

export default function OminousRipplesOfferingPage() {
  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">

      {/* ── NAV ── */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-10 py-9">
        <a
          href="/"
          style={MONO}
          className="text-[13px] font-light tracking-[0.18em] text-white/90 uppercase hover:text-white/60 transition-colors"
        >
          Illiqua
        </a>
        <span style={MONO} className="text-[11px] tracking-[0.12em] text-white/30 uppercase">
          Patina Protocol · XRPL
        </span>
      </nav>

      {/* ── HERO ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-10 py-20">
        <p style={MONO} className="text-[11px] tracking-[0.3em] text-[#FFD700]/70 uppercase mb-10">
          Illiqua · First Offering
        </p>

        {/* Signature visual — concentric ripple rings, animating outward */}
        <div className="relative w-[200px] h-[200px] mb-10" aria-hidden="true">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <circle className="illiqua-ripple-ring" cx="100" cy="100" r="36" style={{ animationDelay: "0s" }} />
            <circle className="illiqua-ripple-ring" cx="100" cy="100" r="36" style={{ animationDelay: "1.3s" }} />
            <circle className="illiqua-ripple-ring" cx="100" cy="100" r="36" style={{ animationDelay: "2.6s" }} />
          </svg>
          <style>{`
            .illiqua-ripple-ring {
              fill: none;
              stroke: #FFD700;
              stroke-width: 1;
              opacity: 0;
              transform-box: fill-box;
              transform-origin: center;
              animation: illiqua-ripple-expand 3.9s ease-out infinite;
            }
            @keyframes illiqua-ripple-expand {
              0% { transform: scale(0.3); opacity: 0.65; }
              80% { opacity: 0; }
              100% { transform: scale(2.1); opacity: 0; }
            }
            @media (prefers-reduced-motion: reduce) {
              .illiqua-ripple-ring {
                animation: none;
                opacity: 0.2;
                transform: scale(1.4);
              }
            }
          `}</style>
        </div>

        <h1 style={SERIF} className="text-[52px] md:text-[72px] italic font-light leading-[1.05] text-[#f5f0e8]">
          Ominous Ripples
        </h1>

        <p style={MONO} className="mt-5 text-[12px] md:text-[13px] tracking-[0.15em] text-white/40 uppercase">
          Shepard Fairey · Edition 373 of 500 · Signed Original
        </p>

        <p style={MONO} className="mt-10 text-[13px] text-white/45 leading-relaxed max-w-[560px]">
          This page is shared directly — with collectors considering a certificate, and
          with Water.org, as the prospective charity partner for this specific offering.
          Both are reading the same page.
        </p>
      </section>

      {/* ── WHY THIS PIECE ── */}
      <section className="relative px-6 md:px-10 py-24 border-t border-white/[0.06]">
        <div className="max-w-[820px] mx-auto">
          <p style={MONO} className="text-[11px] tracking-[0.25em] text-[#FFD700]/60 uppercase mb-6 text-center">
            Why this piece
          </p>
          <h2 style={SERIF} className="text-[32px] md:text-[38px] italic font-light text-white/85 leading-[1.15] text-center mb-10">
            A donated artwork usually has two options. Neither maximises its value.
          </h2>

          <div className="flex flex-col md:flex-row gap-4 mb-10">
            {[
              { label: "Display it", sub: "No capital unlocked. The work sits unseen.", gold: false },
              { label: "Sell it", sub: "Capital unlocked. The work is lost forever.", gold: false },
              { label: "Tokenize it", sub: "Full value crowdfunded. The work stays intact and on public view.", gold: true },
            ].map((opt) => (
              <div
                key={opt.label}
                style={MONO}
                className={`flex-1 border rounded-[4px] px-6 py-6 ${
                  opt.gold ? "border-[#FFD700]/40 bg-[#FFD700]/5" : "border-white/10 bg-white/[0.02]"
                }`}
              >
                <div className={`text-[13px] tracking-[0.1em] uppercase mb-2 ${opt.gold ? "text-[#FFD700]/85" : "text-white/40"}`}>
                  {opt.label}
                </div>
                <div className={`text-[12px] leading-relaxed ${opt.gold ? "text-white/55" : "text-white/25"}`}>
                  {opt.sub}
                </div>
              </div>
            ))}
          </div>

          <p style={MONO} className="text-[13px] leading-relaxed text-white/35 text-center max-w-[640px] mx-auto">
            Illiqua tokenizes the artwork into {TOTAL_CELLS.toLocaleString()} fractional certificates instead.
            The physical print is never sold or divided — it remains held, insured, and on public view —
            while the value it represents is unlocked and crowdfunded by collectors and supporters.
          </p>

          <div className="mt-10 border border-white/10 rounded-[4px] bg-white/[0.02] px-6 py-6 text-center">
            <p style={MONO} className="text-[12px] leading-relaxed text-white/45">
              Illiqua is in active conversation with{" "}
              <span className="text-white/70">Water.org</span> about serving as the charity partner for
              this specific offering. <span className="text-white/70">Nothing is signed yet</span> — this
              page describes a proposed structure, not a confirmed partnership.
            </p>
          </div>
        </div>
      </section>

      {/* ── WHY WATER ── */}
      <section className="relative px-6 md:px-10 py-24 border-t border-white/[0.06]">
        <div className="max-w-[820px] mx-auto">
          <p style={MONO} className="text-[11px] tracking-[0.25em] text-[#FFD700]/60 uppercase mb-6 text-center">
            Why Water.org
          </p>
          <h2 style={SERIF} className="text-[32px] md:text-[38px] italic font-light text-white/85 leading-[1.15] text-center mb-10">
            The ripple is not a coincidence of design.
          </h2>

          <div className="flex flex-col gap-5 text-[13px] leading-relaxed text-white/40" style={MONO}>
            <p>
              Ominous Ripples is built around concentric rings moving outward from a single point.
              Illiqua&apos;s own gallery reveals this same artwork the same way — cell by cell, ring by
              ring, as each certificate sells and the gold mask lifts a little further outward. Both are
              a small thing, repeated, that adds up to something whole.
            </p>
            <p>
              That is also, roughly, how Water.org works. Rather than funding one-time wells or
              infrastructure builds, Water.org backs market-driven micro-lending — small loans that let
              families finance their own water and sanitation connections, repaid and recycled into the
              next loan. One loan ripples into the next. Water.org and WaterEquity have helped an
              estimated <span className="text-white/65">92 million people</span> gain access to water or
              sanitation this way. Roughly{" "}
              <span className="text-white/65">2.1 billion people</span> still lack safely managed access.
            </p>
            <p className="text-white/25 text-[12px]">
              One small aside, stated plainly so it isn&apos;t misread: this is built on the XRP Ledger,
              whose name happens to share the same water metaphor as the artwork and the charity. That is
              a coincidence of naming, not a claimed relationship with Ripple Labs, the company —
              Illiqua has no affiliation with Ripple Labs.
            </p>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="relative px-6 md:px-10 py-24 border-t border-white/[0.06]">
        <div className="max-w-[900px] mx-auto">
          <p style={MONO} className="text-[11px] tracking-[0.25em] text-[#FFD700]/60 uppercase mb-4 text-center">
            How it works
          </p>
          <h2 style={SERIF} className="text-[32px] md:text-[38px] italic font-light text-white/85 text-center mb-14">
            Five steps, from print to public gallery
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {HOW_IT_WORKS.map((step) => (
              <div key={step.num} style={MONO} className="bg-white/[0.02] border border-white/10 rounded-[4px] p-6">
                <div className="text-[13px] tracking-[0.2em] text-[#FFD700]/60 mb-4">{step.num}</div>
                <div className="text-[13px] tracking-[0.1em] text-white/65 uppercase mb-3">{step.title}</div>
                <p className="text-[12px] leading-relaxed text-white/30">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHERE THE MONEY GOES ── */}
      <section className="relative px-6 md:px-10 py-24 border-t border-white/[0.06]">
        <div className="max-w-[820px] mx-auto text-center">
          <p style={MONO} className="text-[11px] tracking-[0.25em] text-[#FFD700]/60 uppercase mb-4">
            Where the money goes
          </p>
          <h2 style={SERIF} className="text-[32px] md:text-[38px] italic font-light text-white/85 mb-12">
            Simple. Transparent. On-chain.
          </h2>

          <div className="flex flex-col md:flex-row gap-4 mb-10">
            <div className="flex-1 bg-[#FFD700]/8 border border-[#FFD700]/30 rounded-[4px] p-8">
              <div style={SERIF} className="text-[44px] md:text-[56px] font-light text-[#FFD700]/85 leading-none mb-3">
                {(CHARITY_SHARE * 100).toFixed(0)}%
              </div>
              <div style={MONO} className="text-[12px] tracking-[0.1em] text-white/45 uppercase">
                To the charity partner
              </div>
            </div>
            <div className="flex-1 bg-white/[0.02] border border-white/10 rounded-[4px] p-8">
              <div style={SERIF} className="text-[44px] md:text-[56px] font-light text-white/30 leading-none mb-3">
                {(PLATFORM_SHARE * 100).toFixed(0)}%
              </div>
              <div style={MONO} className="text-[12px] tracking-[0.1em] text-white/25 uppercase">
                Illiqua platform fee — tokenization, legal structuring, wallet infrastructure, gallery hosting
              </div>
            </div>
          </div>

          <p style={MONO} className="text-[12px] text-white/30 leading-relaxed max-w-[560px] mx-auto mb-10">
            Plus a {ROYALTY_PERCENT}% royalty on every secondary market resale, routed automatically to the
            issuer via native XRP Ledger TransferFee — no manual enforcement, no invoicing.
          </p>

          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row gap-4 justify-center">
            <div style={MONO}>
              <div className="text-[24px] text-white/80 tracking-[-0.01em]">
                {TOTAL_MOBILIZED_XRP.toLocaleString()} XRP
              </div>
              <div className="text-[10px] text-white/25 tracking-[0.1em] uppercase mt-1">
                Total mobilized if all {TOTAL_CELLS.toLocaleString()} cells sell
              </div>
            </div>
            <div className="hidden md:block w-px bg-white/10" />
            <div style={MONO}>
              <div className="text-[24px] text-[#FFD700]/80 tracking-[-0.01em]">
                ~{Math.round(CHARITY_XRP).toLocaleString()} XRP
              </div>
              <div className="text-[10px] text-white/25 tracking-[0.1em] uppercase mt-1">
                Estimated to the charity partner
              </div>
            </div>
          </div>

          <p style={MONO} className="mt-8 text-[10px] text-white/15 tracking-[0.1em] uppercase">
            Figures shown in XRP only — XRP price fluctuates, so no USD conversion is implied
          </p>
        </div>
      </section>

      {/* ── ALREADY LIVE ── */}
      <section className="relative px-6 md:px-10 py-24 border-t border-white/[0.06]">
        <div className="max-w-[700px] mx-auto text-center">
          <p style={MONO} className="text-[11px] tracking-[0.25em] text-[#FFD700]/60 uppercase mb-4">
            Already live
          </p>
          <h2 style={SERIF} className="text-[32px] md:text-[38px] italic font-light text-white/85 mb-6">
            This is not a mockup.
          </h2>
          <p style={MONO} className="text-[13px] leading-relaxed text-white/40 max-w-[520px] mx-auto mb-8">
            Illiqua is live today on the XRP Ledger mainnet. The first real Ominous Ripples certificate
            was minted on June 29, 2026, and the gallery reveal is running in public right now.
          </p>
          <a
            href="/gallery"
            style={MONO}
            className="inline-block border border-white/15 text-white/50 text-[12px] tracking-[0.2em] uppercase px-10 py-4 rounded-[2px] hover:border-white/35 hover:text-white/80 transition-colors cursor-pointer"
          >
            View the live gallery →
          </a>
        </div>
      </section>

      {/* ── PARTNER CALLOUT ── */}
      <section className="relative px-6 md:px-10 py-24 border-t border-white/[0.06]">
        <div className="max-w-[700px] mx-auto">
          <div className="border border-[#FFD700]/30 bg-[#FFD700]/5 rounded-[4px] p-8 md:p-10 text-center">
            <p style={MONO} className="text-[11px] tracking-[0.2em] text-[#FFD700]/70 uppercase mb-5">
              If you are evaluating this as a partner
            </p>
            <p style={MONO} className="text-[13px] leading-relaxed text-white/55 mb-6">
              In plain terms: Illiqua tokenizes a donated, insured, publicly-held artwork into{" "}
              {TOTAL_CELLS.toLocaleString()} certificates at {PRICE_XRP} XRP each. {(CHARITY_SHARE * 100).toFixed(0)}%
              of every sale would go to Water.org, {(PLATFORM_SHARE * 100).toFixed(0)}% covers Illiqua&apos;s
              tokenization, legal, wallet and gallery infrastructure, and a {ROYALTY_PERCENT}% royalty on
              resales continues indefinitely on-chain. The artwork itself is never sold or divided.
              This is a proposal under discussion, not a signed agreement.
            </p>
            <a
              href="mailto:admin@illiqua.art?subject=Water.org%20Partnership%20Inquiry"
              style={MONO}
              className="inline-block bg-[#FFD700] text-[#0a0a08] text-[12px] tracking-[0.2em] uppercase px-8 py-4 rounded-[2px] hover:bg-[#FFD700]/90 transition-colors cursor-pointer"
            >
              Start the conversation →
            </a>
          </div>
        </div>
      </section>

      {/* ── DUAL CTA ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.06]">
        <div className="max-w-[700px] mx-auto flex flex-col md:flex-row gap-4 justify-center">
          <a
            href="/purchase"
            style={MONO}
            className="flex-1 text-center bg-white/90 text-[#0a0a08] text-[13px] tracking-[0.2em] uppercase px-10 py-5 rounded-[2px] hover:bg-white transition-colors cursor-pointer"
          >
            Own A Cell — {PRICE_XRP} XRP
          </a>
          <a
            href="mailto:admin@illiqua.art"
            style={MONO}
            className="flex-1 text-center border border-white/15 text-white/50 text-[13px] tracking-[0.2em] uppercase px-10 py-5 rounded-[2px] hover:border-white/35 hover:text-white/80 transition-colors cursor-pointer"
          >
            Partner With Us
          </a>
        </div>
      </section>

      {/* ── FOOTER / LEGAL DISCLAIMER ── */}
      <footer className="relative px-6 md:px-10 py-10 border-t border-white/[0.06]">
        <div className="max-w-[820px] mx-auto flex flex-col gap-4 items-center text-center">
          <p style={MONO} className="text-[11px] tracking-[0.15em] text-white/25 uppercase">
            Illiqua · Patina Protocol
          </p>
          <p style={MONO} className="text-[10px] text-white/15 leading-relaxed max-w-[600px]">
            These certificates are issued for collector purposes only. They do not constitute an
            investment, security, or financial instrument of any kind. Illiqua makes no representation
            or guarantee regarding the future value of these certificates or the underlying artwork.
          </p>
        </div>
      </footer>

    </main>
  );
}
