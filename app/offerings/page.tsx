"use client";

import Link from "next/link";

const OFFERINGS = [
  {
    slug: "ominous-ripples",
    name: "Ominous Ripples",
    artist: "Shepard Fairey",
    edition: "373 of 500",
    cells: "100,000",
    price: "2 XRP",
    status: "active",
    image: "/artwork/Ominous_Ripples_373.png",
  },
  // Future artworks get added here as they're tokenized
];

export default function OfferingsPage() {
  return (
    <main className="relative flex min-h-screen w-full flex-col bg-[#0a0a08] px-4 md:px-10 py-9">

      {/* Header */}
      <div className="relative z-10 text-center mb-16">
        <p
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="mb-5 text-[10px] tracking-[0.25em] text-white/28 uppercase"
        >
          Illiqua · First Campaign
        </p>
        <h1
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
          className="text-[42px] font-light italic text-white/85"
        >
          Our First Campaign
        </h1>
        <p
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="mt-4 text-[13px] text-white/40"
        >
          Join the campaign. Own a piece of the story.
        </p>
      </div>

      {/* Xaman onboarding banner */}
      <div className="relative z-10 max-w-[1100px] mx-auto w-full mb-10">
        <div className="border border-[#FFD700]/30 bg-[#FFD700]/5 rounded-[4px] px-6 md:px-10 py-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              className="text-[26px] md:text-[30px] italic text-white/90 mb-2"
            >
              New to crypto? Get a Xaman wallet
            </div>
            <p
              style={{ fontFamily: "'DM Mono', monospace" }}
              className="text-[12px] tracking-[0.05em] text-white/40"
            >
              A beginner&apos;s setup guide, from downloading the app to funding your first wallet.
            </p>
          </div>
          <Link
            href="/getting-started"
            style={{ fontFamily: "'DM Mono', monospace" }}
            className="bg-[#FFD700] text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase px-8 py-3.5 rounded-[2px] hover:bg-[#FFD700]/90 transition-colors cursor-pointer whitespace-nowrap text-center"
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
              <div className="w-full h-[200px] md:h-auto md:w-[320px] flex-shrink-0 bg-black flex items-center justify-center rounded-[2px]">
                <a href={art.image} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                  <img
                    src={art.image}
                    alt={`${art.name} by ${art.artist}`}
                    className="w-full h-full object-contain cursor-zoom-in hover:opacity-90 transition-opacity"
                  />
                </a>
              </div>

              <div className="bg-white/[0.02] border border-white/10 rounded-[4px] p-8 flex flex-col md:flex-row md:items-center justify-between flex-1 min-h-[220px] gap-6">
                <div>
                  <div
                    style={{ fontFamily: "'Cormorant Garamond', serif" }}
                    className="text-[36px] italic text-white/90 mb-2"
                  >
                    {art.name}
                  </div>
                  <div
                    style={{ fontFamily: "'DM Mono', monospace" }}
                    className="text-[11px] tracking-[0.1em] text-white/35 uppercase mb-4"
                  >
                    {art.artist} · Edition {art.edition}
                  </div>
                  <div className="flex items-center gap-6">
                    <div style={{ fontFamily: "'DM Mono', monospace" }}>
                      <div className="text-[20px] text-white/70">{art.cells}</div>
                      <div className="text-[9px] tracking-[0.15em] text-white/22 uppercase mt-0.5">
                        Certificates
                      </div>
                    </div>
                    <div className="w-px h-8 bg-white/8" />
                    <div style={{ fontFamily: "'DM Mono', monospace" }}>
                      <div className="text-[20px] text-white/70">{art.price}</div>
                      <div className="text-[9px] tracking-[0.15em] text-white/22 uppercase mt-0.5">
                        Per certificate
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <a
                    href="/purchase"
                    style={{ fontFamily: "'DM Mono', monospace" }}
                    className="bg-white/90 text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase px-7 py-3.5 rounded-[2px] hover:bg-white transition-colors cursor-pointer whitespace-nowrap text-center"
                  >
                    Purchase a Cell
                  </a>
                  <a
                    href="/gallery"
                    style={{ fontFamily: "'DM Mono', monospace" }}
                    className="border border-white/15 text-white/40 text-[11px] tracking-[0.2em] uppercase px-7 py-3.5 rounded-[2px] hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer whitespace-nowrap text-center"
                  >
                    View Gallery Reveal
                  </a>
                  <Link
                    href="/offerings/water"
                    style={{ fontFamily: "'DM Mono', monospace" }}
                    className="border border-white/15 text-white/40 text-[11px] tracking-[0.2em] uppercase px-7 py-3.5 rounded-[2px] hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer whitespace-nowrap text-center"
                  >
                    How This Supports Water.org
                  </Link>
                </div>
              </div>
            </div>

            {art.slug === "ominous-ripples" && (
              <div className="border-l-2 border-[#FFD700]/50 pl-4">
                <p
                  style={{ fontFamily: "'DM Mono', monospace" }}
                  className="text-[12px] leading-relaxed text-white/55"
                >
                  Buying a certificate does not mean the artwork comes to you. The physical
                  piece stays intact, on display, and in Illiqua&apos;s care. That is the whole
                  point. What you own is your certificate: a permanent, on-chain record of
                  your participation, corresponding to one exact position in the grid. The
                  artwork will never be divided, cut, or distributed. It will be exhibited,
                  maintained, and made available for yearly viewings. Your certificate is
                  yours to keep, display, or trade. The painting stays on the wall.
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Empty state hint for future offerings */}
      <div className="relative z-10 max-w-[760px] mx-auto w-full text-center pb-10">
        <p
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="text-[10px] tracking-[0.15em] text-white/15 uppercase"
        >
          More works added as new editions are tokenized
        </p>
      </div>
    </main>
  );
}