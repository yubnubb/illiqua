import Link from "next/link";
import GatedPurchaseButton from "@/components/gated-purchase-button";


const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export const metadata = {
  title: "Our First Campaign — Illiqua",
  description: "Join the campaign. Own a piece of the story.",
};

const isTestnet = process.env.XRPL_NETWORK?.includes("altnet");

// TEMPORARY — reveals the real artwork/artist name for the War Child demo
// video, same approach as the earlier blur removal. Revert by setting
// this back to false once recording is done.
const DEMO_MODE = true;

const OFFERINGS = [
  {
    slug: "ominous-ripples",
    name: isTestnet && !DEMO_MODE ? "Test Certificate" : "Ominous Ripples",
    artist: isTestnet && !DEMO_MODE ? "John / Jane Doe" : "Shepard Fairey",
    edition: "373 of 500",
    cells: "5,000",
    price: "2 XRP",
    status: "active",
    image: "/artwork/Ominous_Ripples_373.png",
    charityLogo: "/charity/war-child-logo.png",
    charityName: "War Child",
  },
  // Future artworks get added here as they are tokenized
];

export default function OfferingsPage() {
  return (

      <main className="relative flex min-h-screen w-full flex-col bg-[#0a0a08] px-4 md:px-10 py-9">

      {/* Header */}
      <div className="relative z-10 text-center mb-16">
        <h1
          style={SERIF}
          className="text-[48px] md:text-[64px] font-light italic text-white/85"
        >
          Join the campaign. Own a piece of the story.
        </h1>
      </div>

      {/* Xaman onboarding banner */}
      <div className="relative z-10 max-w-[1100px] mx-auto w-full mb-10">
        <div className="border border-[#FFD700]/30 bg-[#FFD700]/5 rounded-[4px] px-6 md:px-10 py-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div
              style={SERIF}
              className="text-[24px] md:text-[28px] italic text-white/90 mb-2"
            >
              New to digital assets? Get a Xaman wallet
            </div>
            <p
              style={MONO}
              className="text-[14px] tracking-[0.05em] text-white/40 leading-relaxed"
            >
              A beginner&apos;s setup guide, from downloading the app to funding your first wallet.
            </p>
          </div>
          <Link
            href="/getting-started"
            style={MONO}
            className="bg-[#FFD700] text-[#0a0a08] text-[15px] tracking-[0.2em] uppercase px-8 py-3.5 rounded-[2px] hover:bg-[#FFD700]/90 transition-colors cursor-pointer whitespace-nowrap text-center"
          >
            Start Here
          </Link>
        </div>
      </div>

      {/* Offerings grid */}
      <div className="relative z-10 max-w-[1100px] mx-auto w-full flex flex-col gap-5 mb-20">
        {OFFERINGS.map((art) => (
          <div key={art.slug} className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row items-stretch gap-6">

              {/* Artwork image — no link, blurred pending rights clearance */}
              <div className="w-full h-[200px] md:h-auto md:w-[320px] flex-shrink-0 bg-black flex items-center justify-center rounded-[2px]">
                <img
                  src={art.image}
                  alt={`${art.name} by ${art.artist}`}
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Charity logo — who this campaign benefits */}
              {art.charityLogo && (
                <div className="w-full h-[120px] md:h-auto md:w-[160px] flex-shrink-0 bg-white/[0.02] border border-white/10 rounded-[2px] flex flex-col items-center justify-center gap-3 p-4">
                  <img
                    src={art.charityLogo}
                    alt={art.charityName}
                    className="w-full h-auto max-h-[140px] object-contain"
                  />
                  <span
                    style={MONO}
                    className="text-[9px] tracking-[0.15em] text-white/25 uppercase text-center"
                  >
                    Benefiting {art.charityName}
                  </span>
                </div>
              )}

              {/* Artwork info and actions */}
              <div className="bg-white/[0.02] border border-white/10 rounded-[4px] p-8 flex flex-col md:flex-row md:items-center justify-between flex-1 min-h-[220px] gap-6">
                <div>
                  <div
                    style={SERIF}
                    className="text-[36px] italic text-white/90 mb-2"
                  >
                    {art.name}
                  </div>
                  <div
                    style={MONO}
                    className="text-[13px] tracking-[0.08em] text-white/35 uppercase mb-4"
                  >
                    {art.artist} · Edition {art.edition}
                  </div>
                  <div className="flex items-center gap-6">
                    <div style={MONO}>
                      <div className="text-[20px] text-white/70">{art.cells}</div>
                      <div className="text-[12px] tracking-[0.1em] text-white/22 uppercase mt-0.5">
                        Certificates
                      </div>
                    </div>
                    <div className="w-px h-8 bg-white/8" />
                    <div style={MONO}>
                      <div className="text-[20px] text-white/70">{art.price}</div>
                      <div className="text-[12px] tracking-[0.1em] text-white/22 uppercase mt-0.5">
                        Per certificate
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <GatedPurchaseButton />
                  <a
                    href="/gallery"
                    style={MONO}
                    className="border border-white/15 text-white/40 text-[12px] tracking-[0.15em] uppercase px-5 py-3.5 rounded-[2px] hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer text-center"
                  >
                    View Gallery Reveal
                  </a>
                  <Link
                    href={`/offerings/charity-details/${art.slug}`}
                    style={MONO}
                    className="border border-white/15 text-white/40 text-[12px] tracking-[0.15em] uppercase px-5 py-3.5 rounded-[2px] hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer text-center"
                  >
                    {art.charityName} Campaign Details
                  </Link>
                </div>
              </div>
            </div>

            {art.slug === "ominous-ripples" && (
              <div className="border-l-2 border-[#FFD700]/50 pl-4 max-w-[760px]">
                <p
                  style={MONO}
                  className="text-[14px] leading-relaxed text-white/55"
                >
                  When you contribute through Illiqua, the artwork is kept safe, cared for, and permanent. You are not buying a fragment of the canvas. You are funding a charitable cause, and receiving a permanent on-chain record that says you were here, with this small corner of the artwork carrying your name. The piece is held in proper storage and as the community grows, we plan to bring it out for yearly viewings, and one day perhaps a permanent gallery of donated works, having helped fund charitable causes. Your certificate is yours to keep and display. The artwork stays whole.
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer hint */}
      <div className="relative z-10 max-w-[760px] mx-auto w-full text-center pb-10">
        <p
          style={MONO}
          className="text-[11px] tracking-[0.15em] text-white/15 uppercase"
        >
          More works added as new editions are funded
        </p>
      </div>

    </main>

  );
}