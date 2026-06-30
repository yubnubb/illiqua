"use client";

export default function LandingPage() {
  return (
    <main className="relative flex min-h-screen w-full flex-col bg-[#0a0a08] px-10 py-9">

      {/* Ripple rings */}
      <div className="pointer-events-none absolute left-1/2 top-[280px] -translate-x-1/2 -translate-y-1/2">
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
      <nav className="relative z-10 flex items-center justify-between mb-20">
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
      <div className="relative z-10 text-center flex flex-col items-center mb-28">
        <p
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="mb-7 text-[10px] tracking-[0.25em] text-white/28 uppercase"
        >
          Physical art · Fractional ownership · XRP Ledger
        </p>

        <h1
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
          className="text-[54px] font-light leading-[1.1] tracking-[-0.01em] text-white/92 max-w-[700px]"
        >
          Own a fraction of
          <br />
          <em className="text-white/40 italic">Art History.</em>
        </h1>

        <p
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
          className="mt-6 text-[17px] font-light tracking-[0.04em] text-white/35 max-w-[480px]"
        >
          Physical art, tokenized on the XRP Ledger. One print.
          Thousands of certificates. One ledger.
        </p>

        <div className="mt-10">
          <a
            href="#how-it-works"
            style={{ fontFamily: "'DM Mono', monospace" }}
            className="bg-white/90 text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase px-10 py-4 rounded-[2px] hover:bg-white transition-colors cursor-pointer inline-block"
          >
            Learn about the project
          </a>
        </div>
      </div>

      {/* How it works — three steps */}
      <div id="how-it-works" className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[900px] mx-auto mb-28 w-full">
        {[
          {
            num: "01",
            title: "The artwork",
            desc: "A signed original print is the physical anchor — held, insured, and verifiable.",
          },
          {
            num: "02",
            title: "The protocol",
            desc: "The print is mapped to a grid. Each cell becomes a tokenized fractional claim on the XRP Ledger.",
          },
          {
            num: "03",
            title: "The certificate",
            desc: "Every cell mints an NFT certificate, permanently recorded on Arweave and verifiable on-chain.",
          },
        ].map((step) => (
          <div
            key={step.num}
            style={{ fontFamily: "'DM Mono', monospace" }}
            className="bg-white/[0.02] border border-white/10 rounded-[4px] p-7"
          >
            <div className="text-[10px] tracking-[0.2em] text-[#FFD700]/70 mb-4">
              {step.num}
            </div>
            <div className="text-[13px] tracking-[0.1em] text-white/70 uppercase mb-3">
              {step.title}
            </div>
            <p className="text-[11px] leading-relaxed text-white/30">
              {step.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Why fractional */}
      <div className="relative z-10 max-w-[560px] mx-auto text-center mb-28">
        <div className="w-[60px] h-px bg-white/10 mx-auto mb-8" />
        <h2
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
          className="text-[26px] italic text-white/60 mb-5"
        >
          Why fractional?
        </h2>
        <p
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="text-[11px] leading-relaxed text-white/30 tracking-[0.02em]"
        >
          Art ownership has always required full capital outlay. Patina Protocol
          divides physical works into verifiable, tradeable, on-chain certificates —
          so collectors can own a real, documented stake in a piece without
          buying the whole thing.
        </p>
      </div>

      {/* Final CTA */}
      <div className="relative z-10 text-center mb-20">
        <a
          href="/offerings"
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="rounded-[2px] border border-white/15 px-10 py-4 text-[11px] tracking-[0.2em] text-white/50 uppercase transition-colors hover:border-white/35 hover:text-white/80 cursor-pointer inline-block"
        >
          Explore our current offerings
        </a>
      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-end justify-between mt-auto pt-10 border-t border-white/8">
        <div className="flex items-center">
          {[
            { num: "100,000", label: "Total certificates" },
            { num: "2 XRP", label: "Per certificate" },
            { num: "Ed. 373/500", label: "Signed original" },
          ].map((stat, i) => (
            <div key={stat.label} className="flex items-center">
              {i > 0 && <div className="mx-8 h-10 w-px bg-white/8" />}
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