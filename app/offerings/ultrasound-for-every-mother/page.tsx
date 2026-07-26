import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Ultrasound for Every Mother — Illiqua",
  description:
    "Help fund a portable ultrasound machine for Instituto Saude Para Todos in Imperatriz, Brazil. One certificate. One step closer to prenatal care for every mother.",
};

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

const REVENUE_SPLIT = [
  {
    pct: "80%",
    label: "To Instituto Saude Para Todos",
    detail:
      "Direct, per certificate sold. Towards the portable ultrasound machine, team training, and the first months of expanded prenatal care.",
  },
  {
    pct: "20%",
    label: "Illiqua platform fee",
    detail:
      "Tokenization, legal structuring, wallet infrastructure, gallery hosting, and permanent storage for every certificate.",
  },
  {
    pct: "3%",
    label: "Secondary royalty",
    detail:
      "Routed automatically on every resale via native XRP Ledger mechanics, indefinitely.",
  },
];

const PHOTOS = [
  {
    src: "/images/adasarto/adasarto-equipe-care_team.jpg",
    alt: "Instituto Saude Para Todos care team",
    caption: "The care team at Instituto Saude Para Todos",
  },
  {
    src: "/images/adasarto/adasarto-comunidade-clinic.jpg",
    alt: "Community gathering at Instituto Saude Para Todos",
    caption: "Community gathering in Imperatriz",
  },
  {
    src: "/images/adasarto/adasarto-comunidade-espera-waiting_for_care.jpg",
    alt: "Patients waiting for care",
    caption: "Patients waiting for care in the neighborhood",
  },
  {
    src: "/images/adasarto/adasarto-consulta-medica-consultation.jpg",
    alt: "Medical consultation in progress",
    caption: "Medical consultation at the clinic",
  },
];

export default function UltrasoundForEveryMotherPage() {
  return (
    <main className="min-h-screen bg-[#0a0a08] text-white">
      <style>{`
        @keyframes ripple-ring {
          0% { transform: scale(0.35); opacity: 0.9; }
          100% { transform: scale(1); opacity: 0; }
        }
        .ripple-ring {
          animation: ripple-ring 4.5s cubic-bezier(0.2, 0.6, 0.4, 1) infinite;
          transform-origin: center;
        }
        @media (prefers-reduced-motion: reduce) {
          .ripple-ring { animation: none; opacity: 0.35; }
        }
      `}</style>

      {/* ── Hero ── */}
      <section className="relative px-6 md:px-8 pt-16 pb-20 max-w-[1100px] mx-auto overflow-hidden">
        <svg
          viewBox="0 0 400 400"
          className="pointer-events-none absolute right-[-60px] top-[-40px] w-[320px] h-[320px] md:w-[420px] md:h-[420px] opacity-70"
          aria-hidden="true"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <circle
              key={i}
              cx="200"
              cy="200"
              r="180"
              fill="none"
              stroke="#FFD700"
              strokeOpacity="0.5"
              strokeWidth="1"
              className="ripple-ring"
              style={{ animationDelay: `${i * 0.9}s` }}
            />
          ))}
        </svg>

        <div
          style={MONO}
          className="relative text-[10px] tracking-[0.3em] text-[#FFD700]/70 uppercase mb-5"
        >
          Illiqua · First Campaign
        </div>
        <h1
          style={SERIF}
          className="relative text-[48px] md:text-[68px] italic font-light leading-[1.05] text-[#f5f0e8] mb-4"
        >
          Ultrasound for Every Mother
        </h1>
        <div
          style={MONO}
          className="relative text-[17px] tracking-[0.15em] text-[#FFD700] uppercase mb-10"
        >
          Instituto Saude Para Todos · Imperatriz, Maranhao, Brazil
        </div>

        <p
          style={MONO}
          className="relative text-[14px] md:text-[15px] text-white/70 leading-relaxed max-w-[640px] mb-4"
        >
          This is the first campaign Illiqua is running under the Patina
          Protocol, and the first place we are hoping to prove that fractional
          ownership can fund something that matters close to the ground.
        </p>
        <p
          style={MONO}
          className="relative text-[13px] text-white/35 leading-relaxed max-w-[640px]"
        >
          If you are visiting from Instituto Saude Para Todos: welcome.
          Everything below is written for you as much as for a collector.
        </p>
      </section>

      {/* ── Why This Campaign ── */}
      <section className="px-6 md:px-8 py-16 border-t border-white/10 max-w-[1100px] mx-auto">
        <div className="grid md:grid-cols-[220px_1fr] gap-8 md:gap-16">
          <div
            style={MONO}
            className="text-[10px] tracking-[0.2em] text-[#FFD700] uppercase"
          >
            Why This Campaign
          </div>
          <div className="max-w-[640px]">
            <p style={MONO} className="text-[14px] text-white/70 leading-relaxed mb-5">
              In Imperatriz, Maranhao, pregnant women in the Tocantina region
              travel 60 kilometers for a prenatal ultrasound. They spend an
              entire day away from home, wait for hours, and return exhausted.
              Many give up prenatal care entirely because of the fatigue and
              the cost of travel.
            </p>
            <p style={MONO} className="text-[14px] text-white/70 leading-relaxed mb-5">
              Instituto Saude Para Todos already operates in the neighborhood,
              serving 140 expectant mothers every month with medical
              appointments, physical therapy, and medication, all sustained by
              donations and run as a nonprofit. The one missing piece is a
              portable ultrasound unit that brings prenatal imaging into the
              clinic itself, so that an exam and a consultation can happen on
              the same day, in the same place, with no travel.
            </p>
            <p
              style={MONO}
              className="text-[13px] text-[#FFD700]/70 leading-relaxed"
            >
              We are in active conversation with Instituto Saude Para Todos
              about being the charity partner for this campaign. Nothing is
              signed yet. This page exists partly to show them, plainly, what
              we have built and what we are proposing.
            </p>
          </div>
        </div>
      </section>

      {/* ── The People Behind This ── */}
      <section className="px-6 md:px-8 py-16 border-t border-white/10 max-w-[1100px] mx-auto">
        <div className="grid md:grid-cols-[220px_1fr] gap-8 md:gap-16">
          <div
            style={MONO}
            className="text-[10px] tracking-[0.2em] text-[#FFD700] uppercase"
          >
            The People Behind This
          </div>
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-3 md:gap-4">
              {PHOTOS.map((photo) => (
                <div key={photo.src} className="flex flex-col gap-2">
                  <div className="relative aspect-[4/3] rounded-[4px] overflow-hidden">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, 33vw"
                    />
                  </div>
                  <p
                    style={MONO}
                    className="text-[10px] text-white/35 tracking-[0.05em] leading-relaxed"
                  >
                    {photo.caption}
                  </p>
                </div>
              ))}
            </div>
            <p
              style={MONO}
              className="text-[13px] text-white/50 leading-relaxed max-w-[640px]"
            >
              Instituto Saude Para Todos is already operating. 140 expectant
              mothers are served every month in Imperatriz, Maranhao.
            </p>
          </div>
        </div>
      </section>

      {/* ── Why This Artwork ── */}
      <section className="px-6 md:px-8 py-16 border-t border-white/10 max-w-[1100px] mx-auto">
        <div className="grid md:grid-cols-[220px_1fr] gap-8 md:gap-16">
          <div
            style={MONO}
            className="text-[10px] tracking-[0.2em] text-[#FFD700] uppercase"
          >
            Why This Artwork
          </div>
          <div className="max-w-[640px]">
            <p style={MONO} className="text-[14px] text-white/70 leading-relaxed mb-5">
              Ominous Ripples is a signed original print by Shepard Fairey,
              edition 373 of 500. Fairey has spent his career making art in
              service of social causes, from political consciousness to
              humanitarian campaigns. Using his work as the vehicle for a
              healthcare crowdfund feels like a natural continuation of that
              tradition.
            </p>
            <p style={MONO} className="text-[14px] text-white/70 leading-relaxed">
              The artwork itself is a set of concentric rings spreading outward
              from a single point. That is also how this gallery reveals: one
              purchase lifts one cell of gold mask, and the piece opens outward
              as more people join. Each cell sold brings one more mother in
              Imperatriz closer to a prenatal scan she does not have to travel
              60 kilometers to receive.
            </p>
          </div>
        </div>
      </section>

      {/* ── Where The Money Goes ── */}
      <section className="px-6 md:px-8 py-16 border-t border-white/10 max-w-[1100px] mx-auto">
        <div className="grid md:grid-cols-[220px_1fr] gap-8 md:gap-16">
          <div
            style={MONO}
            className="text-[10px] tracking-[0.2em] text-[#FFD700] uppercase"
          >
            Where The Money Goes
          </div>
          <div className="max-w-[640px]">
            <div className="flex flex-col gap-4 mb-8">
              {REVENUE_SPLIT.map((row) => (
                <div
                  key={row.label}
                  className="flex gap-5 bg-white/[0.03] border border-white/10 rounded-[4px] p-5"
                >
                  <div
                    style={SERIF}
                    className="text-[30px] italic text-[#FFD700] leading-none w-[70px] shrink-0"
                  >
                    {row.pct}
                  </div>
                  <div>
                    <div
                      style={MONO}
                      className="text-[12px] tracking-[0.05em] text-white/85 mb-1"
                    >
                      {row.label}
                    </div>
                    <p
                      style={MONO}
                      className="text-[12px] text-white/40 leading-relaxed"
                    >
                      {row.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <p style={MONO} className="text-[13px] text-white/40 leading-relaxed">
              The campaign goal is R$ 24,000 for the ultrasound machine and
              initial operating costs. At current XRP rates, 5,000 certificates
              at 2 XRP each gets close to that number, with any excess going
              directly to sustaining the clinic expanded prenatal services for
              a full year. XRP value fluctuates so we are quoting targets in
              both currencies rather than locking to one.
            </p>
          </div>
        </div>
      </section>

      {/* ── Already Live ── */}
      <section className="px-6 md:px-8 py-16 border-t border-white/10 max-w-[1100px] mx-auto">
        <div className="grid md:grid-cols-[220px_1fr] gap-8 md:gap-16">
          <div
            style={MONO}
            className="text-[10px] tracking-[0.2em] text-[#FFD700] uppercase"
          >
            Already Live
          </div>
          <div className="max-w-[640px]">
            <p
              style={MONO}
              className="text-[14px] text-white/70 leading-relaxed mb-6"
            >
              This is not a mockup. The full pipeline, wallet connection,
              payment, minting, certificate generation, and permanent Arweave
              storage is live on XRPL mainnet, with a real first certificate
              minted on June 29, 2026.
            </p>
            <Link
              href="/gallery"
              style={MONO}
              className="inline-block border border-white/15 text-white/60 text-[11px] tracking-[0.15em] uppercase px-6 py-3 rounded-[2px] hover:border-white/35 hover:text-white/90 transition-colors"
            >
              Watch The Live Reveal
            </Link>
          </div>
        </div>
      </section>

      {/* ── Partner Callout ── */}
      <section className="px-6 md:px-8 py-16 border-t border-white/10 max-w-[1100px] mx-auto">
        <div className="bg-[#FFD700]/[0.04] border border-[#FFD700]/25 rounded-[4px] p-8 md:p-10 max-w-[820px] mx-auto">
          <div
            style={MONO}
            className="text-[10px] tracking-[0.2em] text-[#FFD700]/70 uppercase mb-5"
          >
            If You Are Evaluating This As A Partner
          </div>
          <p
            style={MONO}
            className="text-[14px] text-white/70 leading-relaxed mb-5"
          >
            The short version: a signed Shepard Fairey original is already
            placed with Illiqua. It is fractionalized into 5,000 certificates
            on the XRP Ledger, sold for 2 XRP each. 80% of every sale would
            route directly to Instituto Saude Para Todos, automatically, with
            no manual step in between. The infrastructure is already live on
            mainnet. Nothing about this campaign depends on a partnership being
            finalized first, we would simply prefer, and would be honored, for
            the proceeds to reach you.
          </p>
          <p
            style={MONO}
            className="text-[14px] text-white/70 leading-relaxed mb-6"
          >
            We would welcome the chance to talk this through, answer questions,
            or share the technical documentation in more depth.
          </p>
          <a
            href="mailto:admin@illiqua.art?subject=Instituto%20Saude%20Para%20Todos%20Partnership%20Inquiry"
            style={MONO}
            className="inline-block bg-[#FFD700] text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase px-7 py-3.5 rounded-[2px] hover:bg-[#FFD700]/90 transition-colors"
          >
            Talk To Us
          </a>
        </div>
      </section>

      {/* ── Dual CTA ── */}
      <section className="px-6 md:px-8 py-16 border-t border-white/10 max-w-[1100px] mx-auto">
        <div className="flex flex-col md:flex-row gap-4 md:gap-6 max-w-[640px] mx-auto">
          <Link
            href="/purchase"
            style={MONO}
            className="flex-1 text-center bg-white/90 text-[#0a0a08] text-[12px] tracking-[0.2em] uppercase px-8 py-4 rounded-[2px] hover:bg-white transition-colors"
          >
            Own A Cell · 2 XRP
          </Link>
          <a
            href="mailto:admin@illiqua.art"
            style={MONO}
            className="flex-1 text-center border border-white/15 text-white/50 text-[12px] tracking-[0.2em] uppercase px-8 py-4 rounded-[2px] hover:border-white/35 hover:text-white/80 transition-colors"
          >
            Partner With Us
          </a>
        </div>
      </section>

      {/* ── Legal disclaimer ── */}
      <section className="px-6 md:px-8 py-12 border-t border-white/10 max-w-[1100px] mx-auto">
        <p
          style={MONO}
          className="text-[10px] text-white/20 leading-relaxed max-w-[640px]"
        >
          Certificates are issued for collector purposes only. They do not
          constitute an investment, security, or financial instrument of any
          kind. Illiqua makes no representation or guarantee regarding the
          future value of any certificate or the underlying artwork.
        </p>
      </section>
    </main>
  );
}