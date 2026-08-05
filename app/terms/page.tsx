import type { Metadata } from "next";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export const metadata: Metadata = {
  title: "Terms of Service - Illiqua",
  description: "Terms governing your use of Illiqua and its fractional ownership certificates.",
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

function LegalReviewNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[12px] italic leading-relaxed text-white/25">
      Legal review needed: {children}
    </p>
  );
}

export default function TermsPage() {
  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-10 py-20">
        <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/70 uppercase mb-10">
          Illiqua · Terms of Service
        </p>

        <h1 style={SERIF} className="text-[48px] md:text-[64px] italic font-light leading-[1.1] text-[#f5f0e8] max-w-[800px]">
          Terms of Service
        </h1>

        <p style={SERIF} className="mt-8 text-[19px] md:text-[22px] font-light italic text-[#c8c4b8] leading-relaxed max-w-[640px]">
          These terms govern your use of Illiqua, operated by Backerston Labs UG
          (haftungsbeschränkt) (&quot;we,&quot; &quot;us,&quot; &quot;Illiqua&quot;). By
          using the platform, you agree to them.
        </p>

        <p style={MONO} className="mt-8 text-[12px] tracking-[0.05em] text-white/25 italic">
          Effective [date]. This is our first version and is under legal review.
        </p>
      </section>

      {/* ── WHAT ILLIQUA IS ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>What Illiqua Is</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            Illiqua lets you purchase a fractional ownership certificate, minted as an NFT
            on the XRP Ledger, representing a share in a physical artwork held by Illiqua.
            The artwork itself stays intact and in our custody. Your certificate represents
            your fractional interest in it.
          </p>
        </div>
      </section>

      {/* ── WHAT A CERTIFICATE IS, AND WHAT IT IS NOT ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>What A Certificate Is, And What It Is Not</SectionLabel>
          <div className="flex flex-col gap-3" style={MONO}>
            <Bullet>
              A certificate represents fractional ownership of the artwork. It does{" "}
              <Lead>not</Lead> transfer copyright, reproduction rights, or any right to
              display, print, or otherwise reproduce the artwork or its image.
            </Bullet>
            <Bullet>
              Owning a certificate does not entitle you to physical possession of the
              artwork.
            </Bullet>
            <Bullet>
              Certificates are transferable on the XRP Ledger like any other NFT, subject
              to the ledger&apos;s own rules and any transfer fee set at mint.
            </Bullet>
          </div>
        </div>
      </section>

      {/* ── HOW A PURCHASE WORKS ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>How A Purchase Works</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <div className="flex flex-col gap-3">
              <Bullet>
                You connect your own wallet through Xaman. We never hold your funds or your
                private keys.
              </Bullet>
              <Bullet>
                Payment is made directly in XRP, from your wallet to ours, on the XRP
                Ledger.
              </Bullet>
              <Bullet>
                Once payment is confirmed on-chain, we mint the corresponding certificate
                and create an offer for you to accept it into your wallet.
              </Bullet>
              <Bullet>
                Blockchain transactions are irreversible by design. Once a payment is
                confirmed on the ledger, it cannot be reversed by us, by you, or by anyone
                else.
              </Bullet>
            </div>
            <LegalReviewNote>
              German consumer law generally provides a statutory right of withdrawal
              (Widerrufsrecht) and a cooling-off period for consumer purchases. Whether and
              how this applies to an irreversible on-chain purchase of a digital
              certificate, and what remedy we can practically offer given blockchain
              irreversibility, needs to be defined here by counsel before this section is
              considered complete.
            </LegalReviewNote>
          </div>
        </div>
      </section>

      {/* ── FEES AND CHARITY ALLOCATION ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Fees And Charity Allocation</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <p className="text-[15px] leading-relaxed text-white/45">
              We retain a portion of each sale as a commission to cover Illiqua&apos;s
              operating costs, including legal, storage, and insurance. The remainder is
              allocated to our charity partner.
            </p>
            <LegalReviewNote>
              exact commission percentage, payout schedule, and charity partner terms
              should be stated precisely here once finalized, rather than described in
              general terms.
            </LegalReviewNote>
          </div>
        </div>
      </section>

      {/* ── RISKS YOU SHOULD UNDERSTAND ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Risks You Should Understand</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <div className="flex flex-col gap-3">
              <Bullet>
                The value of a certificate is not guaranteed, and Illiqua does not
                represent that certificates will hold or increase in value.
              </Bullet>
              <Bullet>
                The XRP Ledger and Arweave (where certificate and artwork data are stored)
                are outside our control. We cannot modify or delete records once they are
                published there.
              </Bullet>
              <Bullet>
                Cryptocurrency and blockchain technology carry general risks, including
                price volatility, network issues, and the risk of user error (for example,
                sending funds to the wrong address). We are not responsible for losses
                arising from these risks.
              </Bullet>
            </div>
            <LegalReviewNote>
              depending on how Illiqua&apos;s tokens are classified under EU crypto-asset
              regulation (MiCA), specific mandatory risk disclosures may be required here.
              This section should not be treated as complete or compliant until that
              classification work is finished.
            </LegalReviewNote>
          </div>
        </div>
      </section>

      {/* ── YOUR RESPONSIBILITIES ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Your Responsibilities</SectionLabel>
          <div className="flex flex-col gap-3" style={MONO}>
            <Bullet>
              You are responsible for the security of your own wallet and private keys. We
              cannot recover funds or certificates lost due to a compromised wallet, lost
              seed phrase, or similar.
            </Bullet>
            <Bullet>You must be at least 18 years old to use Illiqua.</Bullet>
            <Bullet>
              You agree not to use Illiqua for any unlawful purpose, including money
              laundering or attempts to circumvent applicable regulation.
            </Bullet>
          </div>
        </div>
      </section>

      {/* ── OUR ROLE AND LIMITATIONS ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Our Role And Limitations</SectionLabel>
          <div className="flex flex-col gap-4" style={MONO}>
            <div className="flex flex-col gap-3">
              <Bullet>
                We are responsible for minting certificates correctly, maintaining custody
                and proper storage of the underlying artwork, and operating the platform in
                good faith.
              </Bullet>
              <Bullet>
                We are not a bank, custodian of your funds, or financial advisor. We do not
                provide investment advice.
              </Bullet>
              <Bullet>
                To the fullest extent permitted by law, Illiqua is provided &quot;as
                is,&quot; without warranties of any kind.
              </Bullet>
            </div>
            <LegalReviewNote>
              the scope of any liability limitation needs to be reviewed for
              enforceability under German law, which restricts how broadly a liability
              waiver can apply, particularly to consumers.
            </LegalReviewNote>
          </div>
        </div>
      </section>

      {/* ── CHANGES TO THESE TERMS ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Changes To These Terms</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            We may update these terms from time to time. The updated version will be
            published here with a revised effective date. Continued use of Illiqua after
            an update constitutes acceptance of the revised terms.
          </p>
        </div>
      </section>

      {/* ── GOVERNING LAW ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Governing Law</SectionLabel>
          <div style={MONO}>
            <LegalReviewNote>
              governing law and jurisdiction for disputes need to be specified by counsel,
              and should account for the fact that users may be located anywhere, while
              Illiqua is based in Germany.
            </LegalReviewNote>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section className="relative px-6 md:px-10 py-20 border-t border-white/[0.08]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-12">
          <SectionLabel>Contact</SectionLabel>
          <p style={MONO} className="text-[15px] leading-relaxed text-white/45">
            Questions about these terms can be sent to{" "}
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
