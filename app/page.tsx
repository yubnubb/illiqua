import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";
import WaitlistForm from "@/components/waitlist-form";

const isTestnet = process.env.XRPL_NETWORK?.includes("altnet");

export const revalidate = 60;

const MONO  = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export default async function HomePage() {
  const db = getSupabaseAdmin();

  const { data: cells } = await db
    .from("cells")
    .select("cell_number, owner_wallet, price_paid_xrp, created_at")
    .eq("status", "minted")
    .order("created_at", { ascending: false });

  const { data: artwork } = await db
    .from("artwork")
    .select("total_tokens")
    .eq("slug", "ominous-ripples")
    .single();

  const totalMinted = cells?.length ?? 0;
  const totalSupply = artwork?.total_tokens ?? 5000;
  const cellsRemaining = totalSupply - totalMinted;
  const uniqueHolders = new Set(cells?.map((c) => c.owner_wallet)).size;
  const totalXrp = cells?.reduce(
    (sum, c) => sum + parseFloat(c.price_paid_xrp ?? "2"),
    0
  ) ?? 0;
  const recentActivity = (cells ?? []).slice(0, 5);

  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-10 py-16">

        {/* Ripple rings */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {[300, 500, 700, 900, 1100].map((size) => (
            <div
              key={size}
              className="absolute rounded-full border border-white/[0.04]"
              style={{ width: size, height: size }}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <span style={MONO} className="mb-8 inline-block text-center text-[18px] md:text-[30px] tracking-[0.12em] md:tracking-[0.2em] text-[#FFD700]/80 uppercase border border-[#FFD700]/50 rounded-[2px] px-4 py-1.5 md:px-6 md:py-2">
            Launch Coming Soon
          </span>

          <p style={MONO} className="mb-8 text-[14px] tracking-[0.3em] text-[#FFD700]/60 uppercase">
            Patina Protocol · XRP Ledger · Arweave
          </p>

          <h1 style={SERIF} className="text-[42px] md:text-[72px] font-light leading-[1.05] md:leading-[1.0] tracking-[-0.02em] text-white/92 max-w-[800px] mb-8">
            Fund a fraction of<br />
            <em className="text-white/38">Art History.</em>
          </h1>

          <p style={SERIF} className="text-[16px] md:text-[20px] font-light text-white/35 max-w-[520px] leading-relaxed mb-14">
            A permanent on-chain receipt for every gift — Illiqua turns donated artwork
            into thousands of on-chain contribution receipts, crowdfunding its full value
            for charities and museums through collectors, artist fans, and donors worldwide.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            <a
              href="/offerings"
              style={MONO}
              className="w-full sm:w-auto text-center bg-white/90 text-[#0a0a08] text-[15px] tracking-[0.2em] uppercase px-10 py-4 rounded-[2px] hover:bg-white transition-colors cursor-pointer"
            >
              Explore the collection
            </a>
            <a
              href="#how-it-works"
              style={MONO}
              className="w-full sm:w-auto text-center border border-white/15 text-white/40 text-[15px] tracking-[0.2em] uppercase px-10 py-4 rounded-[2px] hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer"
            >
              Learn more
            </a>
          </div>

          {/* Live stat */}
          <div className="mt-16 flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span style={MONO} className="text-[13px] tracking-[0.2em] text-white/20 uppercase">
              {isTestnet ? "Live on XRP Ledger Testnet" : "Live on XRP Ledger Mainnet"}
            </span>
          </div>
        </div>
      </section>

      {/* ── RECENT ACTIVITY ── */}
      <section className="relative z-10 px-6 md:px-10 py-12 border-t border-white/[0.06]">
        <div className="max-w-[900px] mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span style={MONO} className="text-[10px] tracking-[0.25em] text-white/30 uppercase">
              Recent Activity
            </span>
          </div>
          {recentActivity.length === 0 ? (
            <p style={MONO} className="text-[12px] text-white/20 tracking-[0.1em] uppercase">
              Be the first to claim a cell.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {recentActivity.map((cell) => {
                const minutesAgo = Math.floor(
                  (Date.now() - new Date(cell.created_at + "Z").getTime()) / 60000
                );
                const timeLabel =
                  minutesAgo < 1
                    ? "just now"
                    : minutesAgo < 60
                    ? `${minutesAgo}m ago`
                    : minutesAgo < 1440
                    ? `${Math.floor(minutesAgo / 60)}h ago`
                    : `${Math.floor(minutesAgo / 1440)}d ago`;
                return (
                  <div
                    key={cell.cell_number}
                    style={MONO}
                    className="flex items-center justify-between border-b border-white/[0.04] pb-2"
                  >
                    <span className="text-[12px] text-white/40 tracking-[0.1em]">
                      Cell #{cell.cell_number.toString().padStart(4, "0")} claimed
                    </span>
                    <span className="text-[11px] text-white/20 tracking-[0.1em]">
                      {timeLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── THE PROBLEM ── */}
      <section id="mission" className="relative z-10 px-6 md:px-10 py-28 border-t border-white/[0.06]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/60 uppercase mb-6">
              The problem
            </p>
            <h2 style={SERIF} className="text-[40px] italic font-light text-white/80 leading-[1.1] mb-6">
              A donated artwork has two options. Neither maximises its value.
            </h2>
            <p style={MONO} className="text-[15px] leading-relaxed text-white/30">
              Display it and unlock no capital. Sell it and lose it forever.
              A signed artwork appraised at $50,000 sitting in storage helps no one.
              Illiqua creates a third option.
            </p>
          </div>
          <div className="flex flex-col gap-4">
            {[
              { label: "Display it", sub: "No capital unlocked. Art later sits unseen.", dim: true },
              { label: "Sell it", sub: "Capital unlocked. Art lost forever.", dim: true },
              { label: "Fund it", sub: "Full value crowdfunded. Art lives on.", dim: false, gold: true },
            ].map((opt) => (
              <div
                key={opt.label}
                style={MONO}
                className={`border rounded-[4px] px-6 py-6 ${opt.gold ? "border-[#FFD700]/40 bg-[#FFD700]/5" : "border-white/8 bg-white/[0.02]"}`}
              >
                <div className={`text-[16px] tracking-[0.1em] uppercase mb-1 ${opt.gold ? "text-[#FFD700]/80" : "text-white/30"}`}>
                  {opt.label}
                </div>
                <div className={`text-[14px] ${opt.gold ? "text-white/50" : "text-white/18"}`}>
                  {opt.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="relative z-10 px-6 md:px-10 py-28 border-t border-white/[0.06]">
        <div className="max-w-[900px] mx-auto">
          <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/60 uppercase mb-4 text-center">
            How it works
          </p>
          <h2 style={SERIF} className="text-[38px] italic font-light text-white/80 text-center mb-16">
            From donated print to global crowdfund
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {[
              { num: "01", title: "The artwork", desc: "A signed original print is donated to a charity or museum. It is held, insured, and authenticated." },
              { num: "02", title: "The grid", desc: "The print is mapped to a precise grid by the Patina Protocol. Each cell represents an individual contribution." },
              { num: "03", title: "The crowdfund", desc: "Cells are sold as NFT certificates to collectors, artist fans, and the charity's donor community." },
              { num: "04", title: "The reveal", desc: "As cells sell, a gold mask lifts in the gallery, revealing the artwork piece by piece in real time." },
            ].map((step) => (
              <div key={step.num} style={MONO} className="bg-white/[0.02] border border-white/8 rounded-[4px] p-7">
                <div className="text-[14px] tracking-[0.2em] text-[#FFD700]/60 mb-5">{step.num}</div>
                <div className="text-[15px] tracking-[0.1em] text-white/60 uppercase mb-3">{step.title}</div>
                <p className="text-[14px] leading-relaxed text-white/28">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── THREE AUDIENCES ── */}
      <section className="relative z-10 px-6 md:px-10 py-28 border-t border-white/[0.06]">
        <div className="max-w-[900px] mx-auto">
          <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/60 uppercase mb-4 text-center">
            Who participates
          </p>
          <h2 style={SERIF} className="text-[38px] italic font-light text-white/80 text-center mb-16">
            Three communities. One crowdfund.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                label: "Collectors",
                desc: "Art collectors who want a verifiable, permanent record of participation in a significant work at an accessible price point.",
                tag: "Fund a piece of art history",
              },
              {
                label: "Artist fans",
                desc: "The artist's own fanbase and community, people who love the work and want a permanent on-chain record of support for it.",
                tag: "Support the artists you love",
              },
              {
                label: "Donors",
                desc: "The charity's existing donor network, supporters who want a lasting, visible way to show their support on-chain.",
                tag: "Give with permanence",
              },
            ].map((aud) => (
              <div key={aud.label} style={MONO} className="bg-white/[0.02] border border-white/8 rounded-[4px] p-8 flex flex-col gap-4">
                <div className="text-[13px] tracking-[0.1em] text-white/65 uppercase">{aud.label}</div>
                <p className="text-[14px] leading-relaxed text-white/28 flex-1">{aud.desc}</p>
                <div className="text-[13px] tracking-[0.12em] text-[#FFD700]/50 uppercase border-t border-white/8 pt-5">{aud.tag}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── REVENUE MODEL ── */}
      <section className="relative z-10 px-6 md:px-10 py-28 border-t border-white/[0.06]">
        <div className="max-w-[700px] mx-auto text-center">
          <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/60 uppercase mb-4">
            Revenue model
          </p>
          <h2 style={SERIF} className="text-[38px] italic font-light text-white/80 mb-12">
            Simple. Transparent. Fair.
          </h2>

          <div className="flex flex-col md:flex-row gap-4 mb-12">
            <div className="flex-1 bg-[#FFD700]/8 border border-[#FFD700]/30 rounded-[4px] p-8">
              <div style={SERIF} className="text-[44px] md:text-[64px] font-light text-[#FFD700]/80 leading-none mb-3">80%</div>
              <div style={MONO} className="text-[14px] tracking-[0.15em] text-white/40 uppercase">To the charity or museum</div>
            </div>
            <div className="flex-1 bg-white/[0.02] border border-white/8 rounded-[4px] p-8">
              <div style={SERIF} className="text-[44px] md:text-[64px] font-light text-white/30 leading-none mb-3">20%</div>
              <div style={MONO} className="text-[14px] tracking-[0.15em] text-white/25 uppercase">Illiqua platform fee</div>
            </div>
          </div>

          <p style={MONO} className="text-[15px] leading-relaxed text-white/28">
            Plus a 3% royalty on all secondary market trades, routed automatically
            to the issuer via native XRP Ledger mechanics. No manual enforcement needed.
          </p>
        </div>
      </section>

      {/* ── THE GALLERY ── */}
      <section className="relative z-10 px-6 md:px-10 py-28 border-t border-white/[0.06]">
        <div className="max-w-[900px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/60 uppercase mb-6">
              The gallery
            </p>
            <h2 style={SERIF} className="text-[38px] italic font-light text-white/80 leading-[1.1] mb-6">
              The artwork never leaves the world.
            </h2>
            <p style={MONO} className="text-[15px] leading-relaxed text-white/30 mb-6">
              Every funded work is anchored in a permanent digital gallery, live and publicly viewable.
              A gold mask covers the artwork at launch. As each cell is purchased,
              the mask lifts in that exact position, revealing the underlying artwork piece by piece.
            </p>
            <p style={MONO} className="text-[15px] leading-relaxed text-white/30">
              The gallery remains open indefinitely. Certificate holders can view the collective work they helped fund,
              trade their receipts on secondary markets, and watch the reveal unfold over time.
              This is not a static NFT collection. It is a living, on-chain crowdfund with a visual heartbeat.
            </p>
          </div>

          {/* Mini gallery preview */}
          <div className="aspect-[4/3] bg-white/[0.02] border border-white/8 rounded-[4px] overflow-hidden relative flex items-center justify-center">
            <div className="absolute inset-0 grid" style={{ gridTemplateColumns: "repeat(12, 1fr)", gridTemplateRows: "repeat(9, 1fr)", gap: "1px", padding: "1px" }}>
              {Array.from({ length: 108 }).map((_, i) => {
                const revealed = [14, 15, 26, 27, 38, 39, 40, 50, 51, 52, 62, 63].includes(i);
                return (
                  <div
                    key={i}
                    className={revealed ? "bg-transparent" : "bg-[#FFD700]/80"}
                    style={{ transition: "background 0.3s" }}
                  />
                );
              })}
            </div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span style={MONO} className="text-[13px] tracking-[0.2em] text-white/20 uppercase">Live gallery preview</span>
            </div>
            <a
              href="/gallery"
              style={MONO}
              className="absolute bottom-4 right-4 text-[13px] tracking-[0.15em] text-[#FFD700]/50 uppercase hover:text-[#FFD700]/80 transition-colors"
            >
              View live gallery
            </a>
          </div>
        </div>
      </section>

      {/* ── CURRENT OFFERING ── */}
      <section className="relative z-10 px-6 md:px-10 py-28 border-t border-white/[0.06]">
        <div className="max-w-[700px] mx-auto text-center">
          <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/60 uppercase mb-4">
            Current offering
          </p>
          <h2 style={SERIF} className="text-[36px] md:text-[52px] italic font-light text-white/85 mb-3">
            Test Certificate
          </h2>
          <p style={MONO} className="text-[13px] md:text-[15px] tracking-[0.1em] text-white/35 uppercase mb-12">
            John / Jane Doe · Edition 373 of 500 · Signed original
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {[
              { num: totalMinted.toLocaleString(), label: "Cells Claimed" },
              { num: cellsRemaining.toLocaleString(), label: "Cells Remaining" },
              { num: uniqueHolders.toLocaleString(), label: "Unique Holders" },
              { num: `${totalXrp.toLocaleString()} XRP`, label: "Total Raised" },
            ].map((stat) => (
              <div key={stat.label} style={MONO} className="bg-white/[0.02] border border-white/8 rounded-[4px] p-6">
                <div className="text-[22px] text-white/75 tracking-[-0.02em] mb-1">{stat.num}</div>
                <div className="text-[13px] tracking-[0.15em] text-white/22 uppercase">{stat.label}</div>
              </div>
            ))}
          </div>

          <a
            href="/purchase"
            style={MONO}
            className="bg-white/90 text-[#0a0a08] text-[15px] tracking-[0.2em] uppercase px-12 py-4 rounded-[2px] hover:bg-white transition-colors cursor-pointer inline-block"
          >
            Claim your certificate
          </a>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="relative z-10 px-6 md:px-10 py-10 border-t border-white/[0.06] flex flex-col md:flex-row items-center gap-3 md:gap-0 justify-between text-center md:text-left">
        <div style={MONO} className="text-[13px] md:text-[15px] tracking-[0.15em] text-white/25 uppercase">
          Illiqua · <a href="https://patinaprotocol.com" target="_blank" rel="noopener noreferrer" className="text-[#FFD700]/40 hover:text-[#FFD700]/70 transition-colors">Patina Protocol ↗</a>
        </div>
        <div style={MONO} className="text-[13px] tracking-[0.15em] text-white/15 uppercase">
          Built on XRPL · Arweave
        </div>
        <div style={SERIF} className="text-[16px] italic text-white/15">
          Test Certificate · John / Jane Doe, 2025
        </div>
      </footer>

      {/* ── WAITLIST ── */}
      <section className="relative z-20 flex flex-col items-center justify-center py-8 border-b border-[#FFD700]/20 bg-[#FFD700]/5">
        <p
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="text-[11px] tracking-[0.25em] text-[#FFD700]/80 uppercase mb-4"
        >
          Join the waitlist — be first to fund a piece of art history
        </p>
        <WaitlistForm />
      </section>

    </main>
  );
}
