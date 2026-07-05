<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Illiqua / Patina Protocol

Physical art tokenization platform on the XRP Ledger.

## Technical Context
- Live URL: illiqua-mu.vercel.app
- Admin dashboard: illiqua-mu.vercel.app/admin
- GitHub: github.com/Illiqua/illiqua (branch: main, account: Illiqua)
- Supabase: illiqua-v2 project (Frankfurt EU, Illiqua org)
- Stack: Next.js 16 App Router, TypeScript, Tailwind, XRPL, Arweave via Irys, Xaman/XUMM wallet, Supabase PostgreSQL
- XRPL: testnet (wss://s.altnet.rippletest.net:51233)
- Issuer wallet: rUJYNHcPF1Zu6DoM4wEG77SXChxE6Th3HE
- SourceTag: 2606180001 (XRPL Summer Waves Hackathon tracking)
- Business email: admin@illiqua.art (forwards to illiqua.art@gmail.com)

## Current Artwork
- Name: Ominous Ripples
- Artist: Shepard Fairey
- Edition: 373 of 500, signed original print, 36"W x 24"H
- Grid: 400 cols x 250 rows = 100,000 cells exactly
- Price: 1 XRP per cell
- Arweave artwork ID: HX7A51MxffLv6_K-LmYVjDL9SckmUbTD7pUciwq2ETg
- Arweave gold mask ID: YkUhssAPqKAVndI8jYSVXNV0zRskKkPMApjLNu5Ckqc

## Architecture
- `lib/protocol/` — Patina Protocol engine (grid.ts, arweave.ts, xrpl.ts, certificate.tsx, mint-log.ts) — migration target, see Migration Status below
- `lib/illiqua/` — Illiqua product layer (supabase.ts, xaman.ts) — migration target, see Migration Status below
- `lib/xrpl.ts`, `lib/mint-log.ts`, `lib/supabase.ts` — flat files, currently LIVE and imported by app/api/*
- `app/api/mint/route.ts` — full mint pipeline with atomic cell reservation
- `app/api/admin/stats/route.ts` — gated admin stats with live XRPL SourceTag counter
- `app/admin/page.tsx` — admin dashboard

## Migration Status
The `lib/protocol/` + `lib/illiqua/` split is an in-progress restructure (being built out
in a separate session), not yet complete. As of now:

- **Live / production**: `app/api/*` imports from the flat `lib/*.ts` files
  (`lib/xrpl.ts`, `lib/mint-log.ts`, `lib/supabase.ts`). These are the source of truth
  for actual runtime behavior.
- **Migration target, not yet wired in**: `lib/protocol/*.ts` and `lib/illiqua/*.ts`.
  Do not treat these as dead code, but also do not treat them as source of truth
  until a cutover commit switches the imports over.
- Any bugfix applied to a live flat file must be ported to its `lib/protocol/` /
  `lib/illiqua/` counterpart before cutover, or the fix will silently regress.

### Fixes applied to live files pending port to migration target:
- **[2026-07-05]** `lib/xrpl.ts`: `mintCellNFT()` now takes a `cellNumber` parameter,
  threaded through all `logMintEvent()` calls (was previously missing, caused
  `mint_logs.cell_number` to be null). `lib/protocol/xrpl.ts` needs the same fix
  ported before any cutover.

## Database (illiqua-v2 Supabase)
Tables: artwork, cells, transactions, holders, certificates, mint_logs
Key constraints: cells has unique(cell_number) constraint preventing duplicate mints
Cells table has: status (reserved/minted), offer_id, certificate_arweave_url, price_paid_xrp, accepted_at

## Buy Flow
1. Beta gate (SHA-256 password, httpOnly cookie)
2. Connect Xaman wallet
3. Select mode: next/random/pick
4. Pay 1 XRP via Xaman
5. reserveCell() atomically before minting (prevents race conditions)
6. Mint NFT on XRPL with SourceTag
7. Generate certificate PNG (no artwork image - copyright pending)
8. Upload certificate + metadata to Arweave
9. confirmCell() updates DB with offer_id, certificate_arweave_url
10. Buyer accepts NFT offer via Xaman

## Known Issues
- `lib/supabase.ts` and `lib/illiqua/supabase.ts` need consolidating

## Pending Work
- Certificate redesign: remove artwork image, use abstract gold grid reveal design instead (copyright reasons)
- Connect illiqua.art domain to new Vercel project
- Projects directory page /projects
- Per-artwork subdomain routing (ominous-ripples.illiqua.art)
- Legal clearance from Gamma Law + Vondran Legal before mainnet
- lib/supabase.ts and lib/illiqua/supabase.ts consolidation
- Port cellNumber fix to lib/protocol/xrpl.ts (see Migration Status)
- Gallery page needs wiring to new illiqua-v2 database

## Legal Status
- Wyoming LLC
- Awaiting copyright clearance on Fairey image reproduction
- Framing tokens as collectibles not securities (no profit expectation)
- Contacted: Gamma Law (gammalaw.com) and Vondran Legal (vondranlegal.com)