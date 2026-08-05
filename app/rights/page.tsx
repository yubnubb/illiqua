import type { Metadata } from "next";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export const metadata: Metadata = {
  title: "Rights - Illiqua",
  description: "Illiqua rights and intellectual property disclosure.",
};

export default function RightsPage() {
  return (
    <main className="min-h-screen bg-[#0a0a08] text-white flex flex-col items-center justify-center px-6">
      <div className="max-w-[600px] text-center flex flex-col items-center gap-8">
        <div
          style={MONO}
          className="text-[12px] tracking-[0.3em] text-[#FFD700]/60 uppercase"
        >
          Illiqua · Rights
        </div>
        <h1
          style={SERIF}
          className="text-[48px] md:text-[64px] italic font-light text-[#f5f0e8] leading-[1.05]"
        >
          Rights &amp; IP
        </h1>
        <p style={MONO} className="text-[15px] text-white/40 leading-relaxed">
          Illiqua does not claim reproduction or copyright rights to any artwork displayed
          on this platform. Certificate holders receive a fractionalized ownership
          certificate only. Licensing status for displayed artwork is disclosed on our
          roadmap page. For rights-related inquiries, contact admin@illiqua.art.
        </p>
      </div>
    </main>
  );
}
