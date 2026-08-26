import Link from "next/link";
import { notFound } from "next/navigation";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export const metadata = {
  title: "Campaign Details | Illiqua",
  description: "About the charity benefiting from this campaign.",
};

const PROGRAM_AREAS = [
  { title: "Child Protection", desc: "Keeping children safe from the direct dangers of armed conflict." },
  { title: "Education", desc: "Access to learning, even in displacement and crisis settings." },
  { title: "Psychosocial Support", desc: "Helping children process conflict-related experiences and rebuild wellbeing." },
  { title: "Livelihoods", desc: "Skills and vocational training toward a self-sufficient future." },
];

// Only one real campaign exists right now, so its content is still just
// hardcoded below rather than pulled from a database. When a second
// campaign is added to OFFERINGS in app/offerings/page.tsx, this is the
// natural point to replace the hardcoded block with a lookup keyed on
// `slug` — either a small per-slug content map, or eventually a real
// charity-info table.
export default async function CharityDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (slug !== "ominous-ripples") {
    notFound();
  }

  return (
    <main className="relative flex min-h-screen w-full flex-col bg-[#0a0a08] px-4 md:px-10 py-9">
      <div className="relative z-10 max-w-[760px] mx-auto w-full">

        <Link
          href="/offerings"
          style={MONO}
          className="inline-block text-[11px] tracking-[0.15em] text-white/25 uppercase hover:text-white/50 transition-colors mb-12"
        >
          ← Back to offerings
        </Link>

        <div className="w-[140px] h-[140px] bg-white/[0.02] border border-white/10 rounded-[2px] flex items-center justify-center p-6 mb-8">
          <img
            src="/charity/war-child-logo.png"
            alt="War Child"
            className="w-full h-full object-contain"
          />
        </div>

        <h1 style={SERIF} className="text-[40px] md:text-[52px] italic font-light text-white/90 mb-6">
          War Child
        </h1>

        <p style={MONO} className="text-[14px] leading-relaxed text-white/40 mb-10">
          War Child works to protect and support children whose lives have been
          disrupted by armed conflict — helping them stay safe, keep learning, and
          recover from what they&apos;ve experienced, alongside their families and
          communities.
        </p>

        <div className="border-l-2 border-[#FFD700]/50 pl-4 mb-14">
          <p style={SERIF} className="italic text-[20px] text-white/60 leading-relaxed">
            Operating across multiple conflict-affected regions worldwide, reaching
            hundreds of thousands of children each year through locally-led programs.
          </p>
        </div>

        <p style={MONO} className="text-[13px] tracking-[0.2em] text-[#FFD700]/60 uppercase mb-6">
          Focus areas
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-14">
          {PROGRAM_AREAS.map((area) => (
            <div
              key={area.title}
              style={MONO}
              className="bg-white/[0.02] border border-white/8 rounded-[4px] p-6"
            >
              <div className="text-[13px] tracking-[0.1em] text-white/65 uppercase mb-2">
                {area.title}
              </div>
              <p className="text-[13px] leading-relaxed text-white/28">
                {area.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="border border-white/10 rounded-[4px] p-8 flex flex-col sm:flex-row items-center justify-between gap-6 mb-10">
          <p style={MONO} className="text-[13px] text-white/40 leading-relaxed">
            This is placeholder campaign information. Full partnership details
            will be published as the campaign is finalized.
          </p>
          <a
            href="https://www.warchild.net"
            target="_blank"
            rel="noopener noreferrer"
            style={MONO}
            className="whitespace-nowrap border border-white/15 text-white/50 text-[12px] tracking-[0.15em] uppercase px-6 py-3.5 rounded-[2px] hover:border-white/35 hover:text-white/80 transition-colors cursor-pointer text-center"
          >
            Visit War Child ↗
          </a>
        </div>

      </div>
    </main>
  );
}