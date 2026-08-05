import type { Metadata } from "next";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export const metadata: Metadata = {
  title: "Rights - Illiqua",
  description: "Illiqua rights and intellectual property disclosure.",
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700] uppercase">
      {children}
    </p>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 text-[15px] text-white/45 leading-relaxed">
      <span className="text-[#FFD700]/60 mt-0.5">•</span>
      <span>{children}</span>
    </div>
  );
}

export default function RightsPage() {
  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-10 py-20">
        <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/70 uppercase mb-10">
          Illiqua · Rights
        </p>

        <h1 style={SERIF} className="text-[48px] md:text-[64px] italic font-light leading-[1.1] text-[#f5f0e8] max-w-[800px]">
          Rights and Intellectual Property
        </h1>

        <p style={MONO} className="mt-8 text-[12px] tracking-[0.05em] text-white/25 italic">
          Effective August 5, 2026. This is our first version and is under legal review.
        </p>
      </section>

      {/* ── WHAT ILLIQUA DOES NOT CLAIM ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>What Illiqua Does Not Claim</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            Illiqua does not claim reproduction, display, or copyright rights to any
            artwork featured on this platform. A certificate purchased through Illiqua
            documents a charitable contribution toward the physical artwork and does not
            represent ownership of it. It does not transfer any right to reproduce, print,
            publicly display, license, or otherwise use the artwork&apos;s image.
          </p>
        </div>
      </section>

      {/* ── ARTWORK LICENSING STATUS ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Artwork Licensing Status</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            Rights to display and use artwork images on this platform are obtained
            directly from the artist or rights holder, and are disclosed openly. Where
            permission is still pending, we say so plainly rather than presenting it as
            settled. The current status for any artwork featured on Illiqua is available
            on our{" "}
            <a
              href="/roadmap"
              className="text-[#FFD700]/60 hover:text-[#FFD700] transition-colors"
            >
              roadmap page
            </a>
            .
          </p>
        </div>
      </section>

      {/* ── IF YOU ARE A RIGHTS HOLDER ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>If You Are A Rights Holder</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            If you are an artist, rights holder, or authorized representative and have a
            concern about how your work is displayed or described on Illiqua, please
            contact us directly at{" "}
            <a
              href="mailto:admin@illiqua.art"
              className="text-[#FFD700]/60 hover:text-[#FFD700] transition-colors"
            >
              admin@illiqua.art
            </a>
            . We take these concerns seriously and will respond promptly.
          </p>
        </div>
      </section>

      {/* ── CERTIFICATE HOLDERS AND THEIR RIGHTS ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Certificate Holders And Their Rights</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              Holding a certificate documents your participation in funding the underlying
              physical artwork, tracked transparently on the XRP Ledger. It does not
              include:
            </p>
            <div className="flex flex-col gap-3">
              <Bullet>Copyright or reproduction rights to the artwork</Bullet>
              <Bullet>The right to print, publish, or commercially use the artwork&apos;s image</Bullet>
              <Bullet>Physical possession of the artwork</Bullet>
            </div>
          </div>
        </div>
      </section>

      {/* ── PLATFORM CONTENT ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Platform Content</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            Text, design, and branding on this website, separate from the artwork itself,
            belong to Illiqua / Backerston Labs UG (haftungsbeschränkt), unless otherwise
            noted.
          </p>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Contact</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            For any rights-related inquiry, reach us at{" "}
            <a
              href="mailto:admin@illiqua.art"
              className="text-[#FFD700]/60 hover:text-[#FFD700] transition-colors"
            >
              admin@illiqua.art
            </a>
            .
          </p>
        </div>
      </section>

    </main>
  );
}
