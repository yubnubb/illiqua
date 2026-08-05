import type { Metadata } from "next";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export const metadata: Metadata = {
  title: "Imprint - Illiqua",
  description: "Illiqua Imprint.",
};

export default function ImprintPage() {
  return (
    <main className="min-h-screen bg-[#0a0a08] text-white flex flex-col items-center justify-center px-6">
      <div className="max-w-[600px] text-center flex flex-col items-center gap-8">
        <div
          style={MONO}
          className="text-[12px] tracking-[0.3em] text-[#FFD700]/60 uppercase"
        >
          Illiqua · Imprint
        </div>
        <h1
          style={SERIF}
          className="text-[48px] md:text-[64px] italic font-light text-[#f5f0e8] leading-[1.05]"
        >
          Imprint
        </h1>
        <p style={MONO} className="text-[15px] text-white/40 leading-relaxed">
          Imprint details will be published here once company incorporation is finalized.
          In the meantime, questions can be directed to{" "}
          <a
            href="mailto:admin@illiqua.art"
            className="text-[#FFD700]/60 hover:text-[#FFD700] transition-colors"
          >
            admin@illiqua.art
          </a>
          .
        </p>
      </div>
    </main>
  );
}
