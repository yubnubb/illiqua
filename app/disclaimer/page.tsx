import type { Metadata } from "next";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export const metadata: Metadata = {
  title: "Disclaimer - Illiqua",
  description: "Illiqua platform disclaimer regarding investment, value, and regulatory risk.",
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700] uppercase">
      {children}
    </p>
  );
}

export default function DisclaimerPage() {
  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-10 py-20">
        <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/70 uppercase mb-10">
          Illiqua · Disclaimer
        </p>

        <h1 style={SERIF} className="text-[48px] md:text-[64px] italic font-light leading-[1.1] text-[#f5f0e8] max-w-[800px]">
          Disclaimer
        </h1>

        <p style={MONO} className="mt-8 text-[12px] tracking-[0.05em] text-white/25 italic">
          Effective August 5, 2026. This is our first version and is under legal review.
        </p>
      </section>

      {/* ── NOT FINANCIAL OR INVESTMENT ADVICE ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Not Financial Or Investment Advice</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            Illiqua is a platform for fractional participation in physical artwork through
            charitable contribution. Nothing on this site constitutes financial,
            investment, or legal advice. We do not recommend purchasing a certificate as
            an investment, and we make no representation about future value.
          </p>
        </div>
      </section>

      {/* ── NO GUARANTEE OF VALUE ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>No Guarantee Of Value</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            The value of a certificate is not guaranteed. Illiqua does not represent that
            certificates will hold, increase, or be resold at any particular value.
            Certificates represent a record of participation in funding a physical
            artwork, not ownership and not a financial return.
          </p>
        </div>
      </section>

      {/* ── BLOCKCHAIN AND TECHNOLOGY RISK ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Blockchain And Technology Risk</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            Illiqua operates on the XRP Ledger and uses Arweave for permanent storage.
            Both are outside our control. Cryptocurrency and blockchain technology carry
            general risks, including price volatility, network issues, and irreversible
            user error, such as sending funds to the wrong address. We are not responsible
            for losses arising from these risks.
          </p>
        </div>
      </section>

      {/* ── REGULATORY STATUS ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Regulatory Status</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            We are still completing our regulatory review under applicable EU crypto-asset
            rules. Illiqua&apos;s classification and the disclosures that follow from it
            are being finalized with counsel, and this page will be updated as that work
            concludes.
          </p>
        </div>
      </section>

      {/* ── NO WARRANTY ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>No Warranty</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            To the fullest extent permitted by law, Illiqua and its content are provided
            &quot;as is,&quot; without warranties of any kind, subject to the protections
            German law provides to consumers.
          </p>
        </div>
      </section>

      {/* ── THIS DISCLAIMER AND OUR TERMS OF SERVICE ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>This Disclaimer And Our Terms Of Service</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            This page summarizes points also covered in our{" "}
            <a
              href="/terms"
              className="text-[#FFD700]/60 hover:text-[#FFD700] transition-colors"
            >
              Terms of Service
            </a>
            . Where the two differ, the Terms of Service govern.
          </p>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Contact</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            Questions can be sent to{" "}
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
