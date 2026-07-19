const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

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
          A Water.org Offering
        </h1>

        <p style={MONO} className="mt-5 text-[24px] md:text-[26px] tracking-[0.15em] text-[#FFD700] uppercase">
          Ominous Ripples · Shepard Fairey · Edition 373 of 500 · Signed Original
        </p>

        <p style={MONO} className="mt-10 text-[13px] text-white/45 leading-relaxed max-w-[560px]">
          This page is shared directly — with collectors considering a certificate, and
          with Water.org, as the prospective charity partner for this specific offering.
          Both are reading the same page.
        </p>
      </section>

      {/* ── WATER STORY ── */}
      <section className="relative flex flex-col items-center text-center px-6 md:px-10 pb-24">
        <div className="flex flex-col gap-5 text-[13px] leading-relaxed text-white/40 max-w-[640px]" style={MONO}>
          <p>
            This offering is being paired with <span className="text-white/70">Water.org</span> as the
            charity partner. Illiqua is actively reaching out to them about it —{" "}
            <span className="text-white/70">nothing is signed yet</span>, and this page describes a
            proposed structure, not a confirmed partnership.
          </p>
          <p>
            Ominous Ripples is built from concentric rings moving outward from a single point, and
            Illiqua&apos;s own gallery reveals it the same way — each cell purchased lifts a piece of the
            gold mask, one ripple echoing outward into the next. Water.org works in much the same shape:
            rather than funding one-time wells or builds, it backs market-driven micro-lending, small
            loans repaid by families and recycled into the next family&apos;s loan, one ripple carrying
            into the next. Water.org and WaterEquity have helped an estimated{" "}
            <span className="text-white/65">92 million people</span> gain access to water or sanitation
            this way, though roughly <span className="text-white/65">2.1 billion people</span> still lack
            safely managed access.
          </p>
          <p className="text-white/25 text-[12px]">
            One aside, stated plainly so it isn&apos;t misread: this runs on the XRP Ledger, whose name
            happens to share the same water metaphor as the artwork and the charity. That is a coincidence
            of naming, not a claimed relationship with Ripple Labs, the company — Illiqua has no
            affiliation with Ripple Labs.
          </p>
        </div>
      </section>

    </main>
  );
}
