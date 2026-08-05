const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

const MONEY_SPLIT = [
  {
    percent: "80%",
    label: "to the charity partner",
    desc: "Direct, per certificate sold. Not a pledge. Routed at the point of sale.",
  },
  {
    percent: "20%",
    label: "Illiqua platform fee",
    desc: "Covers certificate issuance, legal structuring, wallet infrastructure, gallery space, yearly viewings, and permanent storage for every certificate.",
  },
  {
    percent: "3%",
    label: "secondary royalty",
    desc: "Routed automatically on every resale via native XRP Ledger mechanics, indefinitely.",
  },
];

const WHAT_WE_DO = [
  "Source donated artworks from artists and institutions who want their work to do more than hang quietly on a wall.",
  "Fund each piece through the Patina Protocol, our own artwork-agnostic engine built on the XRP Ledger, generating a unique, permanently stored certificate for every cell sold.",
  "Organize gallery space and arrange yearly viewings so certificate holders can see the work they are part of in person.",
  "Maintain the live digital gallery indefinitely, the gold mask lifting cell by cell as each certificate is claimed, visible to anyone, forever.",
  "Handle permanent storage on Arweave so every certificate and its metadata exists independently of Illiqua as a company.",
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700] uppercase">
      {children}
    </p>
  );
}

export default function AboutPage() {
  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-10 py-20">
        <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/70 uppercase mb-10">
          Illiqua · What We Are
        </p>

        <h1 style={SERIF} className="text-[48px] md:text-[64px] italic font-light leading-[1.1] text-[#f5f0e8] max-w-[800px]">
          Charitable crowdfunding, reimagined around art.
        </h1>

        <p style={SERIF} className="mt-8 text-[19px] md:text-[22px] font-light italic text-[#c8c4b8] leading-relaxed max-w-[640px]">
          Illiqua is a crowdfunding mechanism for charitable giving, built around something
          worth gathering around. Not a gallery, not an auction house, not an investment
          platform.
        </p>
      </section>

      {/* ── THE IDEA ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>The Idea</SectionLabel>
          <div className="flex flex-col gap-5" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              Most crowdfunding asks you to believe in a number. Illiqua asks you to believe
              in an object, a real physical work of art, donated to a cause, staying intact
              and on permanent display while thousands of people each claim a small piece of
              its story.
            </p>
            <p className="text-[15px] leading-relaxed text-white/45">
              When a charity donates a work to Illiqua, we don&apos;t sell it. We don&apos;t
              cut it up. We don&apos;t lock it in a vault. We hang it, exhibit it, and invite
              the world to participate in it, one certificate at a time.
            </p>
          </div>
        </div>
      </section>

      {/* ── WHERE THE MONEY GOES ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Where The Money Goes</SectionLabel>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {MONEY_SPLIT.map((item) => (
              <div key={item.label} className="border border-white/10 bg-white/[0.02] rounded-[4px] p-6">
                <div style={SERIF} className="text-[40px] italic font-light text-[#FFD700] leading-none mb-3">
                  {item.percent}
                </div>
                <div style={MONO} className="text-[14px] tracking-[0.1em] text-white/60 uppercase mb-2">
                  {item.label}
                </div>
                <p style={MONO} className="text-[14px] leading-relaxed text-white/30">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHAT WE DO ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>What We Do</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            {WHAT_WE_DO.map((line) => (
              <div key={line} className="flex items-start gap-3 text-[15px] text-white/45 leading-relaxed">
                <span className="text-[#FFD700]/60 mt-0.5">•</span>
                <span>{line}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHO WE ARE ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Who We Are</SectionLabel>
          <div className="flex flex-col gap-5" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              Illiqua is an early-stage project built by one person who believes that art,
              generosity, and technology belong in the same room. We are based in Germany,
              operating on the XRP Ledger, and currently working through legal and charity
              partner clearances before a full public launch.
            </p>
            <p className="text-[15px] leading-relaxed text-white/45">
              We entered the Making Waves Hackathon 2026 as a deliberate stress test of the
              full pipeline before opening to the public. The first mainnet certificate was
              minted on June 29, 2026. Everything you see is real and running.
            </p>
          </div>
        </div>
      </section>

      {/* ── ABOUT OWNERSHIP ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>About Participation</SectionLabel>
          <div className="flex flex-col gap-5">
            <h2 style={SERIF} className="text-[38px] md:text-[48px] italic font-light text-[#f5f0e8]">
              The painting stays on the wall.
            </h2>
            <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
              A common and completely fair question is: what do I actually get?
            </p>
            <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
              You receive a certificate of participation. Not a physical fragment of the
              artwork, not a share in a company, not a promise of financial return, and not
              an ownership stake. A certificate is a permanently recorded, individually
              numbered token on the XRP Ledger that documents your contribution and
              corresponds to one exact grid position on the artwork&apos;s surface.
            </p>
            <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
              The artwork itself will never be cut, divided, sold, or distributed. It was
              donated to Illiqua precisely because it has cultural value that outlasts any
              single sale, and our commitment to the artist, the charity, and every
              certificate holder is that it stays that way. The piece will be kept in proper
              storage, exhibited in gallery space, and made available for yearly viewings that
              certificate holders are welcome to attend.
            </p>

            <div className="border border-[#FFD700]/30 bg-[#FFD700]/5 rounded-[4px] px-6 py-5 mt-2">
              <p style={MONO} className="text-[15px] leading-relaxed text-white/60">
                Think of it less like buying a slice of a pie, and more like having your name
                permanently written into the story of something that matters, while the thing
                itself stays whole.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER DISCLAIMER ── */}
      <footer className="relative px-6 md:px-10 py-10 border-t border-white/[0.08]">
        <div className="max-w-[820px] mx-auto text-center">
          <p style={MONO} className="text-[10px] text-white/15 leading-relaxed">
            Certificates are issued for collector purposes only. They do not constitute an
            investment, security, or financial instrument of any kind. Illiqua makes no
            representation or guarantee regarding the future value of any certificate or the
            underlying artwork.
          </p>
        </div>
      </footer>

      {/* ── PITCH DECK LINK ── */}
      <div className="border-t border-white/[0.06] py-10 text-center max-w-[1100px] mx-auto px-6 md:px-8">
        <p style={MONO} className="text-[11px] tracking-[0.15em] uppercase text-white/50">
          View our Making Waves Hackathon 2026{" "}
          <a href="/deck" className="text-[#FFD700]/60 hover:text-[#FFD700] transition-colors transition-colors">
            pitch deck
          </a>
        </p>
      </div>

    </main>
  );
}
