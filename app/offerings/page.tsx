"use client";
import { useState } from "react";
import Link from "next/link";
import BetaGate from "@/components/beta-gate";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

const isTestnet = process.env.NEXT_PUBLIC_XRPL_NETWORK?.includes("altnet");
const OFFERINGS = [
  {
    slug: "ominous-ripples",
    name: isTestnet ? "Test Certificate" : "Ominous Ripples",
    artist: isTestnet ? "John / Jane Doe" : "Shepard Fairey",
    edition: "373 of 500",
    cells: "5,000",
    price: "2 XRP",
    status: "active",
    image: "/artwork/Ominous_Ripples_373.png",
  },
  // Future artworks get added here as they are tokenized
];

export default function OfferingsPage() {
  const [betaUnlocked, setBetaUnlocked] = useState(false);
  const [showBetaGate, setShowBetaGate] = useState(true);

  return (
    <main className="relative flex min-h-screen w-full flex-col bg-[#0a0a08] px-4 md:px-10 py-9">

      {/* Beta gate modal — shown as overlay when needed */}
      {showBetaGate && !betaUnlocked && (
        <BetaGate
          onUnlock={() => {
            setBetaUnlocked(true);
            setShowBetaGate(false);
          }}
        />
      )}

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
                  className="w-full h-full object-contain blur-md scale-105"
                />
              </div>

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
                  <a
                    href="/purchase"
                    style={MONO}
                    className="bg-white/90 text-[#0a0a08] text-[12px] tracking-[0.15em] uppercase px-5 py-3.5 rounded-[2px] hover:bg-white transition-colors cursor-pointer text-center"
                  >
                    Purchase a Cell
                  </a>
                  <a
                    href="/gallery"
                    style={MONO}
                    className="border border-white/15 text-white/40 text-[12px] tracking-[0.15em] uppercase px-5 py-3.5 rounded-[2px] hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer text-center"
                  >
                    View Gallery Reveal
                  </a>
                  <Link
                    href="/offerings/charity-details"
                    style={MONO}
                    className="border border-white/15 text-white/40 text-[12px] tracking-[0.15em] uppercase px-5 py-3.5 rounded-[2px] hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer text-center"
                  >
                    Campaign Details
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
                  When you buy a certificate, the artwork is kept safe, cared for, and
                  permanent. You are not buying a fragment of the canvas. You are buying
                  your place in something larger, a permanent on-chain record that says
                  you were here and this small corner of the artwork is yours. The piece
                  is held in proper storage and as the community grows, we plan to bring
                  it out for yearly viewings, and one day perhaps a permanent gallery of
                  community owned works. Your certificate is yours to keep, display, or
                  trade. The artwork stays whole.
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
          More works added as new editions are tokenized
        </p>
      </div>

    </main>
  );
}