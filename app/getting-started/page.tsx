const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

type Step = {
  num: string;
  title: string;
  desc: string;
  gold?: boolean;
};

const WALLET_STEPS: Step[] = [
  {
    num: "01",
    title: "Download Xaman",
    desc: "Get it only from the official App Store or Google Play, via xaman.app. Confirm the publisher is XRPL Labs before installing anything.",
  },
  {
    num: "02",
    title: "Set a passcode",
    desc: "Open the app, create a device passcode, and accept the terms. This protects the app locally on your phone.",
  },
  {
    num: "03",
    title: "Create a new account",
    desc: "From the home screen, tap Create a new account. This generates a brand new wallet that only you control.",
  },
  {
    num: "04",
    title: "Write down your recovery phrase",
    desc: "You will see a set of secret numbers, eight rows of six digits. Write them on paper and store them offline. Never take a screenshot, never save them in the cloud. This is the only way to recover your wallet if you lose your phone.",
    gold: true,
  },
  {
    num: "05",
    title: "Confirm the phrase",
    desc: "Xaman will ask you to re-enter it in order, to make sure you recorded it correctly.",
  },
];

const FUNDING_STEPS: Step[] = [
  {
    num: "01",
    title: "Buy XRP on an exchange",
    desc: "Use an exchange that supports XRP, such as Coinbase, Kraken, or Uphold. Availability varies by country, and this is not an endorsement of any one platform.",
  },
  {
    num: "02",
    title: "Find your Xaman address",
    desc: "Open Xaman and tap Receive to see your wallet's public address.",
  },
  {
    num: "03",
    title: "Withdraw to that address",
    desc: "Send around 3.5 XRP from the exchange to your Xaman address. XRPL settles in seconds, your balance should appear almost immediately.",
  },
];

function StepRow({ step }: { step: Step }) {
  return (
    <div className="flex items-start gap-5 md:gap-6">
      <div style={MONO} className="text-[13px] tracking-[0.2em] text-[#FFD700]/60 pt-0.5 w-[28px] flex-shrink-0">
        {step.num}
      </div>
      <div className="flex-1">
        <div style={MONO} className="text-[13px] tracking-[0.1em] text-white/70 uppercase mb-2">
          {step.title}
        </div>
        <p
          style={MONO}
          className={`text-[12px] leading-relaxed ${step.gold ? "text-[#FFD700]/85" : "text-white/35"}`}
        >
          {step.desc}
        </p>
      </div>
    </div>
  );
}

function VideoLinkCard({
  label,
  sublabel,
  href,
}: {
  label: string;
  sublabel: string;
  href: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between gap-4 border border-white/10 rounded-[4px] bg-white/[0.02] px-6 py-5 hover:border-[#FFD700]/40 transition-colors cursor-pointer"
    >
      <div>
        <div style={MONO} className="text-[12px] tracking-[0.1em] text-white/70 uppercase">
          {label}
        </div>
        <div style={MONO} className="text-[10px] tracking-[0.1em] text-white/30 uppercase mt-1">
          {sublabel}
        </div>
      </div>
      <div style={MONO} className="text-[#FFD700]/70 text-[14px] flex-shrink-0">
        ↗
      </div>
    </a>
  );
}

export default function GettingStartedPage() {
  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">

      {/* ── NAV ── */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-10 py-9">
        <a
          href="/"
          style={MONO}
          className="text-[13px] font-light tracking-[0.18em] text-white/90 uppercase hover:text-white/60 transition-colors"
        >
          Illiqua
        </a>
        <span style={MONO} className="text-[11px] tracking-[0.12em] text-white/30 uppercase">
          Patina Protocol · XRPL
        </span>
      </nav>

      {/* ── HERO ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-10 py-20">
        <p style={MONO} className="text-[11px] tracking-[0.3em] text-[#FFD700]/70 uppercase mb-10">
          Illiqua · Getting Started
        </p>

        <h1 style={SERIF} className="text-[52px] md:text-[72px] italic font-light leading-[1.05] text-[#f5f0e8]">
          New to crypto?
        </h1>

        <p style={MONO} className="mt-8 text-[13px] text-white/45 leading-relaxed max-w-[560px]">
          This guide walks you from zero to owning your first certificate, even if you have
          never touched a crypto wallet before. It takes about ten minutes.
        </p>
      </section>

      {/* ── WHAT IS XAMAN ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.06]">
        <div className="max-w-[640px] mx-auto">
          <p style={MONO} className="text-[11px] tracking-[0.25em] text-[#FFD700] uppercase mb-6 text-center">
            What Is Xaman
          </p>
          <p style={MONO} className="text-[13px] leading-relaxed text-white/40 text-center mb-10">
            Xaman is a mobile wallet built specifically for the XRP Ledger. It holds your keys
            locally on your own phone, Illiqua never sees them and never has access to your funds.
            You approve every action yourself, in the app, before anything happens.
          </p>

          <VideoLinkCard
            label="See Xaman in 30 seconds"
            sublabel="Official overview"
            href="https://www.youtube.com/watch?v=03NeneQjuPA"
          />
        </div>
      </section>

      {/* ── SET UP YOUR WALLET ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.06]">
        <div className="max-w-[640px] mx-auto">
          <p style={MONO} className="text-[11px] tracking-[0.25em] text-[#FFD700] uppercase mb-10 text-center">
            Set Up Your Wallet
          </p>

          <div className="flex flex-col gap-8 mb-10">
            {WALLET_STEPS.map((step) => (
              <StepRow key={step.num} step={step} />
            ))}
          </div>

          <VideoLinkCard
            label="Watch the full setup, start to finish"
            sublabel="Step by step tutorial"
            href="https://www.youtube.com/shorts/0h_6qoyT4vc"
          />
        </div>
      </section>

      {/* ── FUND YOUR WALLET ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.06]">
        <div className="max-w-[640px] mx-auto">
          <p style={MONO} className="text-[11px] tracking-[0.25em] text-[#FFD700] uppercase mb-10 text-center">
            Fund Your Wallet
          </p>

          <p style={MONO} className="text-[13px] leading-relaxed text-white/40 mb-5">
            The XRP Ledger requires every wallet to hold a small reserve, currently 1 XRP, just to
            exist. This is a network rule, not a fee, and it stays in your account, it is not
            spent. Holding your certificate itself adds a smaller reserve on top of that, about 0.2
            XRP, since it counts as one item your account owns.
          </p>

          <p style={MONO} className="text-[13px] leading-relaxed text-[#FFD700]/80 mb-8">
            This reserve is not a permanent loss. If you ever close your wallet entirely, most of
            it comes back to you through an AccountDelete transaction, a small community tool like
            xrpl.services can build this for you and hand the actual signing off to Xaman itself,
            so your keys never leave your device. A small amount, currently 0.2 XRP, is burned to
            do this. One catch: the ledger will not let you delete a wallet while it still holds
            any NFTs, so this only applies once you no longer hold your certificate, for example
            after selling it.
          </p>

          <div className="border border-[#FFD700]/30 bg-[#FFD700]/5 rounded-[4px] px-6 py-5 mb-10">
            <p style={MONO} className="text-[12px] leading-relaxed text-white/60">
              Since a cell costs 2 XRP, plan to send around 3.5 XRP in total: roughly 1.2 XRP for
              the network reserve, 2 XRP for your certificate, and a small buffer for network fees.
            </p>
          </div>

          <div className="flex flex-col gap-8">
            {FUNDING_STEPS.map((step) => (
              <StepRow key={step.num} step={step} />
            ))}
          </div>
        </div>
      </section>

      {/* ── YOU'RE READY ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.06]">
        <div className="max-w-[640px] mx-auto text-center">
          <p style={MONO} className="text-[11px] tracking-[0.25em] text-[#FFD700] uppercase mb-6">
            You&apos;re Ready
          </p>
          <p style={MONO} className="text-[13px] leading-relaxed text-white/40 mb-10 max-w-[480px] mx-auto">
            Once your wallet is funded, head back to Illiqua and connect Xaman to buy your first
            cell.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/purchase"
              style={MONO}
              className="bg-white/90 text-[#0a0a08] text-[13px] tracking-[0.2em] uppercase px-10 py-4 rounded-[2px] hover:bg-white transition-colors cursor-pointer"
            >
              Go To Purchase
            </a>
            <a
              href="/offerings"
              style={MONO}
              className="border border-white/15 text-white/40 text-[13px] tracking-[0.2em] uppercase px-10 py-4 rounded-[2px] hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer"
            >
              Back To Offerings
            </a>
          </div>
        </div>
      </section>

      {/* ── FOOTER DISCLAIMER ── */}
      <footer className="relative px-6 md:px-10 py-10 border-t border-white/[0.06]">
        <div className="max-w-[640px] mx-auto text-center">
          <p style={MONO} className="text-[10px] text-white/15 leading-relaxed">
            Crypto assets are volatile and self custody means you are solely responsible for your
            recovery phrase. Illiqua cannot recover a lost wallet on your behalf and does not
            provide financial advice.
          </p>
        </div>
      </footer>

    </main>
  );
}
