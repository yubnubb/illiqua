import type { Metadata } from "next";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export const metadata: Metadata = {
  title: "Roadmap - Illiqua",
  description:
    "Where Illiqua is, where it is going, and what comes after the first campaign.",
};

type MilestoneState = "complete" | "pending" | "future";

type MilestoneTag = {
  label: string;
  kind: "live" | "pending";
};

type Milestone = {
  text: string;
  state: MilestoneState;
  tag?: MilestoneTag;
};

type PhaseStatus = "complete" | "inProgress" | "upcoming" | "vision";

type Phase = {
  number: string;
  status: PhaseStatus;
  date: string;
  title: string;
  description: string;
  milestones: Milestone[];
};

const STATUS_LABEL: Record<PhaseStatus, string> = {
  complete: "Complete",
  inProgress: "In Progress",
  upcoming: "Upcoming",
  vision: "Vision",
};

const STATUS_BADGE_CLASSES: Record<PhaseStatus, string> = {
  complete: "bg-[#FFD700]/10 text-[#FFD700]/80 border border-[#FFD700]/25",
  inProgress: "bg-white/[0.05] text-white/70 border border-white/20",
  upcoming: "bg-transparent text-white/20 border border-white/10",
  vision: "bg-transparent text-white/15 border border-white/[0.07]",
};

const STATUS_DOT_CLASSES: Record<PhaseStatus, string> = {
  complete: "bg-[#FFD700]",
  inProgress: "bg-white/70 animate-pulse",
  upcoming: "bg-white/20",
  vision: "bg-white/15",
};

const TITLE_CLASSES: Record<PhaseStatus, string> = {
  complete: "text-[#f5f0e8]",
  inProgress: "text-[#f5f0e8]",
  upcoming: "text-white/25",
  vision: "text-white/25",
};

const DESC_CLASSES: Record<PhaseStatus, string> = {
  complete: "text-white/45",
  inProgress: "text-white/45",
  upcoming: "text-white/20",
  vision: "text-white/20",
};

const PHASES: Phase[] = [
  {
    number: "Phase 01",
    status: "complete",
    date: "June 2026",
    title: "Proof of Concept",
    description:
      "Build the full pipeline from donated artwork to minted certificate, live on the XRP Ledger mainnet, inside a three month hackathon window.",
    milestones: [
      {
        text: "Patina Protocol participation engine built on XRP Ledger",
        state: "complete",
        tag: { label: "Live", kind: "live" },
      },
      {
        text: "Full buy flow: wallet connect, payment, mint, certificate, delivery",
        state: "complete",
      },
      {
        text: "Certificate generation via next/og, permanent storage on Arweave",
        state: "complete",
      },
      {
        text: "Live gallery reveal: gold mask lifts cell by cell as certificates are claimed",
        state: "complete",
      },
      {
        text: "First mainnet certificate minted June 29, 2026",
        state: "complete",
        tag: { label: "Live", kind: "live" },
      },
      {
        text: "Submitted to Making Waves Hackathon 2026, administered by XRPL Commons, Paris",
        state: "complete",
      },
    ],
  },
  {
    number: "Phase 02",
    status: "inProgress",
    date: "July 2026",
    title: "First Campaign",
    description:
      "Confirm the partnerships, clear the legal foundations, and run the first public charitable campaign on the Patina Protocol.",
    milestones: [
      { text: "Public stress test with invited testers", state: "complete" },
      {
        text: "Variable contribution amount (2, 4, 6, 10 XRP or custom)",
        state: "complete",
      },
      {
        text: "Charity partner confirmed",
        state: "pending",
        tag: { label: "In outreach", kind: "pending" },
      },
      {
        text: "Image display rights from Shepard Fairey / OBEY",
        state: "pending",
        tag: { label: "Submitted", kind: "pending" },
      },
      {
        text: "Legal structuring: German UG formation and EU compliance review",
        state: "pending",
      },
      { text: "First public campaign launch", state: "pending" },
    ],
  },
  {
    number: "Phase 03",
    status: "upcoming",
    date: "Late 2026",
    title: "Protocol Expansion",
    description:
      "A second artwork, a second charity, and the infrastructure to support multiple concurrent campaigns under the Patina Protocol.",
    milestones: [
      { text: "Second artwork funded with a second charity partner", state: "future" },
      { text: "Per-artwork subdomain routing", state: "future" },
      { text: "Secondary marketplace for certificate trading", state: "future" },
      { text: "Public projects directory listing all active campaigns", state: "future" },
      { text: "Yearly gallery viewing event for certificate holders", state: "future" },
    ],
  },
  {
    number: "Phase 04",
    status: "vision",
    date: "2027 and beyond",
    title: "Patina Protocol as Infrastructure",
    description:
      "Any institution, gallery, or artist can run a fundraising campaign for any donated work through the Patina Protocol. Illiqua becomes the first project built on it, not the only one.",
    milestones: [
      {
        text: "Patina Protocol available as a standalone participation engine",
        state: "future",
      },
      {
        text: "Gallery partnerships: museums and institutions running campaigns for their own donations",
        state: "future",
      },
      {
        text: "Community-owned gallery space for certificate holders to view works in person",
        state: "future",
      },
      { text: "Multi-chain support beyond XRP Ledger", state: "future" },
    ],
  },
];

function StatusBadge({ status }: { status: PhaseStatus }) {
  return (
    <span
      style={MONO}
      className={`inline-flex items-center gap-2 text-[10px] tracking-[0.15em] uppercase px-3 py-1 rounded-[2px] ${STATUS_BADGE_CLASSES[status]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT_CLASSES[status]}`} />
      {STATUS_LABEL[status]}
    </span>
  );
}

function MilestoneRow({ milestone }: { milestone: Milestone }) {
  const symbol =
    milestone.state === "complete" ? "✓" : milestone.state === "pending" ? "○" : "·";
  const symbolClass =
    milestone.state === "complete"
      ? "text-[#FFD700]"
      : milestone.state === "pending"
      ? "text-white/30"
      : "text-white/15";
  const textClass =
    milestone.state === "complete"
      ? "text-white/60"
      : milestone.state === "pending"
      ? "text-white/40"
      : "text-white/18";
  const tagClass =
    milestone.tag?.kind === "live"
      ? "bg-green-400/10 text-green-400/70 border border-green-400/20"
      : "bg-[#FFD700]/8 text-[#FFD700]/45 border border-[#FFD700]/15";

  return (
    <div className="flex items-start gap-3">
      <span style={MONO} className={`text-[14px] mt-0.5 w-4 shrink-0 ${symbolClass}`}>
        {symbol}
      </span>
      <span style={MONO} className={`text-[14px] leading-relaxed ${textClass}`}>
        {milestone.text}
        {milestone.tag && (
          <span
            className={`text-[9px] tracking-[0.1em] uppercase px-1.5 py-0.5 rounded-[2px] ml-2 ${tagClass}`}
          >
            {milestone.tag.label}
          </span>
        )}
      </span>
    </div>
  );
}

export default function RoadmapPage() {
  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-10 py-20">
        <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/70 uppercase mb-10">
          Illiqua · Roadmap
        </p>

        <h1 style={SERIF} className="text-[48px] md:text-[64px] italic font-light leading-[1.1] text-[#f5f0e8] max-w-[800px]">
          Where we are. Where we are going.
        </h1>

        <p style={MONO} className="mt-8 text-[15px] leading-relaxed text-white/45 max-w-[640px]">
          Illiqua launched on mainnet on June 29, 2026. This page shows what has shipped,
          what is being finalized, and where the Patina Protocol goes from here.
        </p>
      </section>

      {/* ── PHASES ── */}
      {PHASES.map((phase) => (
        <section key={phase.number} className="relative px-6 md:px-10 py-20 border-t border-white/[0.07]">
          <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8 md:gap-16">
            <div className="flex flex-col gap-3">
              <p style={MONO} className="text-[10px] tracking-[0.25em] text-white/20 uppercase">
                {phase.number}
              </p>
              <div>
                <StatusBadge status={phase.status} />
              </div>
              <p style={MONO} className="text-[11px] text-white/18">
                {phase.date}
              </p>
            </div>

            <div className="flex flex-col gap-5">
              <h2 style={SERIF} className={`text-[32px] italic font-light ${TITLE_CLASSES[phase.status]}`}>
                {phase.title}
              </h2>
              <p style={MONO} className={`text-[15px] leading-relaxed ${DESC_CLASSES[phase.status]}`}>
                {phase.description}
              </p>
              <div className="flex flex-col gap-3 mt-2">
                {phase.milestones.map((milestone) => (
                  <MilestoneRow key={milestone.text} milestone={milestone} />
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* ── GET IN TOUCH ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.07] flex flex-col items-center text-center">
        <p style={MONO} className="text-[13px] text-white/30 max-w-[480px] text-center mb-8">
          The first campaign is live and being stress tested. If you are an artist, a charity,
          or an institution with a work to donate, we would love to hear from you.
        </p>
        <a
          href="mailto:admin@illiqua.art"
          style={MONO}
          className="border border-white/15 text-white/40 text-[15px] tracking-[0.2em] uppercase px-10 py-4 rounded-[2px] hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer"
        >
          Get In Touch
        </a>
      </section>

    </main>
  );
}
