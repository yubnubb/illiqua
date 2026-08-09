import type { Metadata } from "next";
import FaqAccordion from "@/components/faq-accordion";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export const metadata: Metadata = {
  title: "FAQ - Illiqua",
  description: "Frequently asked questions about how Illiqua works, fees, and certificates.",
};

export default function FaqPage() {
  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-10 py-20">
        <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/70 uppercase mb-10">
          Illiqua · FAQ
        </p>
        <h1 style={SERIF} className="text-[48px] md:text-[64px] italic font-light leading-[1.1] text-[#f5f0e8] max-w-[800px]">
          Frequently Asked Questions
        </h1>
      </section>

      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[760px] mx-auto">
          <FaqAccordion />
        </div>
      </section>
    </main>
  );
}
