import type { Metadata } from "next";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export const metadata: Metadata = {
  title: "Privacy Policy - Illiqua",
  description: "How Illiqua collects, uses, and protects your information.",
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

function Lead({ children }: { children: React.ReactNode }) {
  return <span className="text-white/70">{children}</span>;
}

function CookieName({ children }: { children: React.ReactNode }) {
  return (
    <code className="text-[13px] text-[#FFD700]/80 bg-white/5 px-1.5 py-0.5 rounded-[2px]">
      {children}
    </code>
  );
}

export default function PrivacyPage() {
  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-10 py-20">
        <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/70 uppercase mb-10">
          Illiqua · Privacy Policy
        </p>

        <h1 style={SERIF} className="text-[48px] md:text-[64px] italic font-light leading-[1.1] text-[#f5f0e8] max-w-[800px]">
          Privacy Policy
        </h1>

        <p style={SERIF} className="mt-8 text-[19px] md:text-[22px] font-light italic text-[#c8c4b8] leading-relaxed max-w-[640px]">
          Illiqua helps you fund a piece of an artwork, together with everyone else who
          contributes to the same piece. This policy explains in plain words what we
          collect, how it&apos;s used, and the choices you have.
        </p>

        <p style={MONO} className="mt-8 text-[12px] tracking-[0.05em] text-white/25 italic">
          Effective August 5, 2026. This is our first version and is under legal review.
        </p>
      </section>

      {/* ── WHAT WE COLLECT ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>What We Collect</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              We keep this list short on purpose. The information tied to your use of
              Illiqua is:
            </p>
            <div className="flex flex-col gap-3">
              <Bullet>
                <Lead>Wallet address</Lead>, once you connect one through Xaman. An XRP
                Ledger address is public by nature.
              </Bullet>
              <Bullet>
                <Lead>Cell and certificate data</Lead>: which cell number you hold, its NFT
                token ID, and its transaction history.
              </Bullet>
              <Bullet>
                <Lead>Email address</Lead>, only if you choose to add one to your account,
                or if you use our contact form or waitlist.
              </Bullet>
              <Bullet>
                <Lead>Name and message</Lead>, if you write to us through the contact form.
              </Bullet>
              <Bullet>
                <Lead>Basic technical data</Lead> collected automatically by our hosting
                provider, like IP address and browser type, used to keep the site secure
                and working.
              </Bullet>
            </div>
          </div>
        </div>
      </section>

      {/* ── WHAT WE DO NOT COLLECT ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>What We Do Not Collect</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              We built Illiqua to hold as little as possible about you.
            </p>
            <div className="flex flex-col gap-3">
              <Bullet>No passwords. There&apos;s nothing to sign in with, your wallet is your identity.</Bullet>
              <Bullet>No government ID, and no identity verification at this time.</Bullet>
              <Bullet>No fiat payment information. Every purchase is made directly in XRP.</Bullet>
              <Bullet>No advertising trackers, and no ad or behavior tracking.</Bullet>
              <Bullet>No mobile app, so nothing collected through one.</Bullet>
            </div>
          </div>
        </div>
      </section>

      {/* ── WALLET AND THE LEDGER ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Wallet And The Ledger</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              Certificates are minted as NFTs on the XRP Ledger, to your own wallet. Some of
              this is public and permanent, so it helps to know what that means.
            </p>
            <div className="flex flex-col gap-3">
              <Bullet>
                Connecting your wallet through Xaman never gives us access to your funds or
                your private keys. We can&apos;t move anything on your behalf.
              </Bullet>
              <Bullet>
                Your wallet address, and the transactions it makes, are public by nature.
                Anyone can view them on a public XRPL explorer.
              </Bullet>
              <Bullet>
                The artwork image and certificate metadata are stored permanently on
                Arweave, a decentralized storage network. Once published there, it cannot
                be taken down, by us or anyone else.
              </Bullet>
            </div>
          </div>
        </div>
      </section>

      {/* ── PAYMENTS ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Payments</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              Payments happen directly between wallets on the XRP Ledger.
            </p>
            <div className="flex flex-col gap-3">
              <Bullet>
                Illiqua is non-custodial. We never hold your funds. You sign each payment
                yourself, in your own wallet.
              </Bullet>
              <Bullet>
                The XRP Ledger is a public record, so transactions on it can be seen by
                anyone.
              </Bullet>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW INFORMATION IS SHARED ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>How Information Is Shared</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              We do not sell your information, and we do not use it for advertising. We
              share only what running Illiqua actually needs:
            </p>
            <div className="flex flex-col gap-3">
              <Bullet>With Supabase, our database provider, based in the EU.</Bullet>
              <Bullet>With Xaman, when you connect a wallet or sign a transaction.</Bullet>
              <Bullet>
                With Arweave, when artwork or certificate data is published to permanent
                storage.
              </Bullet>
              <Bullet>
                With Resend, our email provider, only for the emails you&apos;d expect
                (contact replies, waitlist confirmations).
              </Bullet>
            </div>
          </div>
        </div>
      </section>

      {/* ── KEEPING AND DELETING YOUR INFORMATION ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Keeping And Deleting Your Information</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              You have some control over your information, with one honest limit around
              the ledger.
            </p>
            <div className="flex flex-col gap-3">
              <Bullet>
                You can ask us to remove your email address or contact form submission from
                our systems at any time.
              </Bullet>
              <Bullet>
                NFTs on the XRP Ledger, and artwork or metadata published to Arweave,
                cannot be deleted. Permanence is built into both systems, so please treat
                anything minted or uploaded as public and lasting.
              </Bullet>
            </div>
          </div>
        </div>
      </section>

      {/* ── COOKIES ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Cookies</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              We use a small number of cookies, all functional, none for tracking or
              advertising:
            </p>
            <div className="flex flex-col gap-3">
              <Bullet>
                <CookieName>beta_access</CookieName> — remembers that you&apos;ve entered
                our beta password, so you&apos;re not asked again on every page.
              </Bullet>
              <Bullet>
                <CookieName>wallet_session</CookieName> — remembers that you&apos;ve
                connected a wallet, so your account page can show your holdings without
                asking you to reconnect every time.
              </Bullet>
              <Bullet>
                <CookieName>admin_access</CookieName> — used internally by us to access
                administrative tools. Not relevant to regular visitors.
              </Bullet>
            </div>
            <p className="text-[15px] leading-relaxed text-white/45">
              We don&apos;t use analytics cookies, advertising cookies, or any cookies that
              track you across other websites.
            </p>
          </div>
        </div>
      </section>

      {/* ── SECURITY ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Security</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              A few design choices reduce what could go wrong.
            </p>
            <div className="flex flex-col gap-3">
              <Bullet>Illiqua is non-custodial, so we never hold the keys to your funds.</Bullet>
              <Bullet>We use encrypted connections (TLS) throughout the site.</Bullet>
              <Bullet>Access to administrative systems is restricted and logged.</Bullet>
            </div>
          </div>
        </div>
      </section>

      {/* ── CHILDREN ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Children</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            Illiqua is intended only for individuals who are at least 18 years old.
          </p>
        </div>
      </section>

      {/* ── LEGAL ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Legal</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              Illiqua is operated by Backerston Labs UG (haftungsbeschränkt), an
              early-stage company based in Germany. We are still finalizing our full legal
              and regulatory review, including under EU crypto-asset regulation, and this
              policy will be updated as that work is completed.
            </p>
            <p className="text-[15px] leading-relaxed text-white/45">
              For questions, requests, or concerns, please reach us at{" "}
              <a
                href="mailto:admin@illiqua.art"
                className="text-[#FFD700]/60 hover:text-[#FFD700] transition-colors"
              >
                admin@illiqua.art
              </a>
              .
            </p>
          </div>
        </div>
      </section>

    </main>
  );
}
