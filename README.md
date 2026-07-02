# Illiqua — Patina Protocol

Physical art tokenization platform on the XRP Ledger.

**Live:** [illiqua.art](https://illiqua.art)  
**Testnet:** [illiqua-mu.vercel.app](https://illiqua-mu.vercel.app)

---

## What is this?

Illiqua tokenizes fractional ownership of physical art prints on the XRP Ledger using the Patina Protocol. Each artwork is mapped to a grid of cells — buyers purchase individual cells as NFTs, receiving a permanent certificate of fractional ownership stored on Arweave.

The gallery reveals the artwork progressively as cells are claimed — a gold mask lifts cell by cell as ownership spreads across the grid.

---

## Current Offering

**Ominous Ripples** — Shepard Fairey  
Edition 373 of 500 · Signed original print · 36" × 24"  
400 × 250 grid = 100,000 cells · 2 XRP per cell  
NFT Taxon: 1337 · SourceTag: 2606180001

---

## Stack

- **Frontend:** Next.js App Router, TypeScript, Tailwind CSS
- **Wallet:** Xaman (XUMM SDK) — WebSocket-based payload resolution, no polling
- **Ledger:** XRP Ledger — NFTokenMint, NFTokenCreateOffer, NFTokenAcceptOffer
- **Storage:** Arweave via Irys — certificate PNGs + NFT metadata JSON
- **Database:** Supabase PostgreSQL (Frankfurt EU)
- **Email:** Resend — waitlist confirmation from admin@illiqua.art
- **Deployment:** Vercel (two projects — mainnet + testnet)

---

## Architecture

```
app/
  page.tsx                    → / (explanatory landing page)
  offerings/page.tsx          → /offerings (artwork list)
  purchase/page.tsx           → /purchase (buy flow)
  gallery/page.tsx            → /gallery (canvas reveal)
  admin/page.tsx              → /admin?secret=... (dashboard)
  api/
    buy/route.ts              → creates Xaman payment payload
    buy/status/[uuid]/        → verifies payment + triggers mint
    mint/route.ts             → full mint pipeline
    accept/route.ts           → creates NFT offer accept payload
    waitlist/route.ts         → email capture + Resend confirmation
    gallery/cells/route.ts    → serves cell data for canvas
    admin/stats/route.ts      → live stats + XRPL SourceTag counter
    xaman/connect/route.ts    → wallet sign-in payload

lib/
  protocol/                   → Patina Protocol engine
    grid.ts                   → grid dimension calculator
    arweave.ts                → Arweave upload + metadata builder
    xrpl.ts                   → XRPL mint + offer functions
    certificate.tsx           → next/og certificate image generator
    mint-log.ts               → audit trail logger
  illiqua/
    supabase.ts               → Supabase client + DB helpers
    xaman.ts                  → Xaman payload creators
```

---

## Buy Flow

1. Beta gate (password protected during testing phase)
2. Connect Xaman wallet via WebSocket sign-in payload
3. Select mode: next / random / pick
4. Pay 2 XRP via Xaman (WebSocket resolves instantly on sign)
5. `reserveCell()` atomically claims cell before XRPL mint
6. Mint NFT on XRPL with Taxon 1337 + SourceTag + 3% TransferFee
7. Generate certificate PNG via next/og (typographic design, no artwork image)
8. Upload certificate + metadata JSON to Arweave permanently
9. `confirmCell()` updates DB with NFT ID, offer ID, certificate URL
10. Buyer accepts NFT sell offer via Xaman WebSocket

Race condition prevention: unique constraint on `cells.cell_number` means only one concurrent request can reserve a cell — any collision is caught at DB level before an expensive XRPL transaction is submitted.

---

## Gallery Reveal

Canvas-based draw loop:
1. Artwork image loads from `public/artwork/placeholder.png`
2. Gold mask rendered on offscreen canvas
3. `destination-out` compositing punches holes for each sold cell
4. Offscreen canvas composited onto main canvas — reveals artwork beneath gold, not black
5. Grey mesh grid overlay (400×250 lines at 0.5px) shows cell structure
6. Refreshes every 30 seconds live
7. Wallet mode (`/gallery?wallet=r...`) pulses white glow on owned cells

---

## NFT Specification

| Field | Value |
|-------|-------|
| TransactionType | NFTokenMint |
| NFTokenTaxon | 1337 |
| SourceTag | 2606180001 |
| TransferFee | 3000 (3% royalty on secondary sales) |
| Flags | 8 (tfTransferable) |
| URI | Arweave metadata JSON URL (hex encoded) |

Royalties route automatically to issuer wallet on all secondary sales via native XRPL TransferFee mechanism — no application-layer enforcement needed.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `XRPL_NETWORK` | `wss://xrplcluster.com` (mainnet) or testnet WSS |
| `XRPL_ISSUER_ADDRESS` | Issuer wallet address |
| `XRPL_ISSUER_WALLET_SEED` | Issuer wallet seed |
| `XRPL_SOURCE_TAG` | 2606180001 |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_KEY` | Supabase service role key |
| `XUMM_API_KEY` | Xaman API key |
| `XUMM_API_SECRET` | Xaman API secret |
| `ARWEAVE_KEY` | Arweave wallet JSON |
| `RESEND_API_KEY` | Resend API key |
| `ADMIN_SECRET` | Admin dashboard query param secret |
| `NEXT_PUBLIC_APP_URL` | App base URL |

---

## Mainnet / Testnet Switching

All switching is done via Vercel environment variables — no code changes required.

**Mainnet:** Two Vercel projects pointing to separate GitHub repos and Supabase projects.  
**Testnet:** `git push origin main` (default)  
**Mainnet:** `git push mainnet main` (deliberate, separate step)

---

## Database Schema

Tables: `artwork`, `cells`, `transactions`, `holders`, `certificates`, `mint_logs`, `waitlist`

Key constraint: `cells.cell_number` has a UNIQUE constraint — prevents duplicate cell mints under any race condition.

---

## Legal

- Wyoming LLC
- Tokens framed as collectibles, not securities (no profit expectation language)
- Copyright clearance on artwork reproduction pending
- Counsel: Gamma Law + Vondran Legal

---

## Pending

- Professional high-res scan of Ominous Ripples for gallery reveal
- `lib/supabase.ts` + `lib/illiqua/supabase.ts` consolidation
- Per-artwork subdomain routing (`ominous-ripples.illiqua.art`)
- Projects/offerings directory expansion
- Patina Protocol / Illiqua frontend separation
- Secondary marketplace

---

*Built during XRPL Summer Waves Hackathon 2026*