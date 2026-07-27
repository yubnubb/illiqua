import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Campaign Details Coming Soon - Illiqua",
  description: "Illiqua campaign details coming soon.",
};

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export default function CampaignPage() {
  return (
    <main className="min-h-screen bg-[#0a0a08] text-white flex flex-col items-center justify-center px-6">
      <div className="max-w-[600px] text-center flex flex-col items-center gap-8">
        <div
          style={MONO}
          className="text-[12px] tracking-[0.3em] text-[#FFD700]/60 uppercase"
        >
          Illiqua · Campaign
        </div>
        <h1
          style={SERIF}
          className="text-[48px] md:text-[64px] italic font-light text-[#f5f0e8] leading-[1.05]"
        >
          Details coming soon.
        </h1>
        <p
          style={MONO}
          className="text-[15px] text-white/40 leading-relaxed"
        >
          We are finalizing the details of our first charitable campaign.
          Check back soon for updates.
        </p>
        <Link
          href="/offerings"
          style={MONO}
          className="border border-white/15 text-white/50 text-[13px] tracking-[0.2em] uppercase px-8 py-3.5 rounded-[2px] hover:border-white/35 hover:text-white/80 transition-colors"
        >
          Back to Offerings
        </Link>
      </div>
    </main>
  );
}
