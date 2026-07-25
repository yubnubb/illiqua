import type { Metadata } from "next";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export const metadata: Metadata = {
  title: "Ultrasound for Every Mother - Illiqua",
  description:
    "Help fund a portable ultrasound machine for Instituto Saude Para Todos in Imperatriz, Brazil. One certificate. One step closer to prenatal care for every mother.",
};

const MONEY_SPLIT = [
  {
    percent: "80%",
    label: "To Instituto Saude Para Todos",
    desc: "Direct, per certificate sold. Towards the portable ultrasound machine, team training, and the first months of expanded prenatal care.",
  },
  {
    percent: "20%",
    label: "Illiqua platform fee",
    desc: "Tokenization, legal structuring, wallet infrastructure, gallery hosting, and permanent storage for every certificate.",
  },
  {
    percent: "3%",
    label: "Secondary royalty",
    desc: "Routed automatically on every resale via native XRP Ledger mechanics, indefinitely.",
  },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={MONO} className="text-[13px] tracking-[0.25em] text-[#FFD700] uppercase">
      {children}
    </p>
  );
}

export default function UltrasoundForEveryMotherOfferingPage() {
  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-10 py-20">
        <p style={MONO} className="text-[11px] tracking-[0.3em] text-[#FFD700]/70 uppercase mb-10">
          Illiqua · First Campaign
        </p>

        {/* Signature visual: concentric ripple rings, animating outward */}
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
          Ultrasound for Every Mother
        </h1>

        <p style={MONO} className="mt-5 text-[17px] md:text-[17px] tracking-[0.15em] text-[#FFD700] uppercase">
          Instituto Saude Para Todos · Imperatriz, Maranhao, Brazil
        </p>

        <p style={MONO} className="mt-10 text-[13px] text-white/45 leading-relaxed max-w-[560px]">
          This is the first campaign Illiqua is running under the Patina Protocol, and the
          first place we are hoping to prove that fractional ownership can fund something
          that matters close to the ground.
        </p>

        <p style={MONO} className="mt-4 text-[13px] text-white/45 leading-relaxed max-w-[560px]">
          If you are visiting from Instituto Saude Para Todos: welcome. Everything below is
          written for you as much as for a collector.
        </p>
      </section>

      {/* ── WHY THIS CAMPAIGN ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Why This Campaign</SectionLabel>
          <div className="flex flex-col gap-5" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              In Imperatriz, Maranhao, pregnant women in the Tocantina region travel 60
              kilometers for a prenatal ultrasound. They spend an entire day away from home,
              wait for hours, and return exhausted. Many give up prenatal care entirely
              because of the fatigue and the cost of travel.
            </p>
            <p className="text-[15px] leading-relaxed text-white/45">
              Instituto Saude Para Todos already operates in the neighborhood, serving 140
              expectant mothers every month with medical appointments, physical therapy, and
              medication, all sustained by donations and run as a nonprofit. The one missing
              piece is a portable ultrasound unit that brings prenatal imaging into the
              clinic itself, so that an exam and a consultation can happen on the same day,
              in the same place, with no travel.
            </p>
            <p className="text-[15px] leading-relaxed text-[#FFD700]/80">
              We are in active conversation with Instituto Saude Para Todos about being the
              charity partner for this campaign. Nothing is signed yet. This page exists
              partly to show them, plainly, what we have built and what we are proposing.
            </p>
          </div>
        </div>
      </section>

      {/* ── WHY THIS ARTWORK ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Why This Artwork</SectionLabel>
          <div className="flex flex-col gap-5" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              Ominous Ripples is a signed original print by Shepard Fairey, edition 373 of
              500. Fairey has spent his career making art in service of social causes, from
              political consciousness to humanitarian campaigns. Using his work as the
              vehicle for a healthcare crowdfund feels like a natural continuation of that
              tradition.
            </p>
            <p className="text-[15px] leading-relaxed text-white/45">
              The artwork itself is a set of concentric rings spreading outward from a
              single point. That is also how this gallery reveals: one purchase lifts one
              cell of gold mask, and the piece opens outward as more people join. Each cell
              sold brings one more mother in Imperatriz closer to a prenatal scan she does
              not have to travel 60 kilometers to receive.
            </p>
          </div>
        </div>
      </section>

      {/* ── THE PEOPLE BEHIND THIS ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>The People Behind This</SectionLabel>
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-2 md:gap-4">
              {/* Instituto Saude Para Todos care team */}
              <div className="aspect-[4/3] bg-white/[0.03] border border-white/10 rounded-[4px] flex items-center justify-center">
                <p style={MONO} className="text-[10px] text-white/20 uppercase tracking-[0.1em]">
                  Photo coming soon
                </p>
              </div>

              {/* Meetings with the local community */}
              <div className="aspect-[4/3] bg-white/[0.03] border border-white/10 rounded-[4px] flex items-center justify-center">
                <p style={MONO} className="text-[10px] text-white/20 uppercase tracking-[0.1em]">
                  Photo coming soon
                </p>
              </div>

              {/* Patients waiting for care */}
              <div className="aspect-[4/3] bg-white/[0.03] border border-white/10 rounded-[4px] flex items-center justify-center">
                <p style={MONO} className="text-[10px] text-white/20 uppercase tracking-[0.1em]">
                  Photo coming soon
                </p>
              </div>

              {/* Medical consultation in progress */}
              <div className="aspect-[4/3] bg-white/[0.03] border border-white/10 rounded-[4px] flex items-center justify-center">
                <p style={MONO} className="text-[10px] text-white/20 uppercase tracking-[0.1em]">
                  Photo coming soon
                </p>
              </div>
            </div>

            <p style={MONO} className="text-[13px] text-white/50 leading-relaxed max-w-[640px]">
              Instituto Saude Para Todos is already operating. 140 expectant mothers are
              served every month in Imperatriz, Maranhao. These photos will show the real
              faces and real care behind this campaign.
            </p>
          </div>
        </div>
      </section>

      {/* ── WHERE THE MONEY GOES ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Where The Money Goes</SectionLabel>
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {MONEY_SPLIT.map((item) => (
                <div key={item.label} className="border border-white/10 bg-white/[0.02] rounded-[4px] p-6">
                  <div style={SERIF} className="text-[40px] italic font-light text-[#FFD700] leading-none mb-3">
                    {item.percent}
                  </div>
                  <div style={MONO} className="text-[12px] tracking-[0.1em] text-white/60 uppercase mb-2">
                    {item.label}
                  </div>
                  <p style={MONO} className="text-[12px] leading-relaxed text-white/30">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
            <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
              The campaign goal is R$ 24,000 for the ultrasound machine and initial
              operating costs. At current XRP rates, 5,000 certificates at 2 XRP each gets
              close to that number, with any excess going directly to sustaining the
              clinic&apos;s expanded prenatal services for a full year. XRP value fluctuates
              so we are quoting targets in both currencies rather than locking to one.
            </p>
          </div>
        </div>
      </section>

      {/* ── ALREADY LIVE ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Already Live</SectionLabel>
          <div className="flex flex-col items-start gap-6" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              This is not a mockup. The full pipeline, wallet connection, payment, minting,
              certificate generation, and permanent Arweave storage is live on XRPL mainnet,
              with a real first certificate minted on June 29, 2026.
            </p>
            <a
              href="/gallery"
              style={MONO}
              className="border border-white/15 text-white/40 text-[11px] tracking-[0.2em] uppercase px-7 py-3.5 rounded-[2px] hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer whitespace-nowrap text-center"
            >
              Watch The Live Reveal
            </a>
          </div>
        </div>
      </section>

      {/* ── PARTNER CALLOUT ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto">
          <div className="border border-[#FFD700]/30 bg-[#FFD700]/5 rounded-[4px] px-6 md:px-10 py-8 flex flex-col gap-5">
            <p style={MONO} className="text-[13px] tracking-[0.25em] text-[#FFD700] uppercase">
              If You Are Evaluating This As A Partner
            </p>
            <p style={MONO} className="text-[14px] leading-relaxed text-white/60">
              The short version: a signed Shepard Fairey original is already placed with
              Illiqua. It is fractionalized into 5,000 certificates on the XRP Ledger, sold
              for 2 XRP each. 80% of every sale would route directly to Instituto Saude Para
              Todos, automatically, with no manual step in between. The infrastructure is
              already live on mainnet. Nothing about this campaign depends on a partnership
              being finalized first, we would simply prefer, and would be honored, for the
              proceeds to reach you.
            </p>
            <p style={MONO} className="text-[14px] leading-relaxed text-white/60">
              We would welcome the chance to talk this through, answer questions, or share
              the technical documentation in more depth.
            </p>
            <div>
              <a
                href="mailto:admin@illiqua.art?subject=Instituto%20Saude%20Para%20Todos%20Partnership%20Inquiry"
                style={MONO}
                className="inline-block bg-[#FFD700] text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase px-8 py-3.5 rounded-[2px] hover:bg-[#FFD700]/90 transition-colors cursor-pointer whitespace-nowrap text-center"
              >
                Talk To Us
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── DUAL CTA ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="/purchase"
            style={MONO}
            className="w-full sm:w-auto bg-white/90 text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase px-8 py-4 rounded-[2px] hover:bg-white transition-colors cursor-pointer whitespace-nowrap text-center"
          >
            Own A Cell · 2 XRP
          </a>
          <a
            href="mailto:admin@illiqua.art"
            style={MONO}
            className="w-full sm:w-auto border border-white/15 text-white/40 text-[11px] tracking-[0.2em] uppercase px-8 py-4 rounded-[2px] hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer whitespace-nowrap text-center"
          >
            Partner With Us
          </a>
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

    </main>
  );
}
