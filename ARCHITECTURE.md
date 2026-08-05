# Illiqua Architecture

Generated from a direct read of the codebase (`app/`, `lib/`, `components/`, `package.json`, `vercel.json`). Notable findings and ambiguities are called out as Mermaid comments (`%%`) inline, and summarized again at the bottom.

```mermaid
flowchart TD
    Browser["Browser / Visitor"]

    %% ── FRONTEND: Next.js App Router ──────────────────────────────
    subgraph Frontend["Frontend — Next.js App Router (app/)"]
        direction TB
        Landing["app/page.tsx\n(landing, server component)"]
        Account["app/account/page.tsx\n(server component)"]
        GalleryPg["app/gallery/page.tsx\n(client, no navbar/footer)"]
        Purchase["app/purchase/page.tsx"]
        Offerings["app/offerings/page.tsx\n(+ offerings-beta-gate.tsx)"]
        AdminPg["app/admin/page.tsx"]
        AdminResendPg["app/admin/resend/page.tsx"]
        ContactPg["app/contact/page.tsx"]
        ContentPgs["Static content pages\nabout · roadmap · getting-started\nmarketplace · deck\nprivacy · terms · imprint · rights · disclaimer"]
        Navbar["components/navbar.tsx"]
        Footer["components/footer.tsx"]
        WalletConnect["components/wallet-connect.tsx"]
        BuyFlow["components/buy-flow.tsx"]
        BetaGate["components/beta-gate.tsx"]
        WaitlistForm["components/waitlist-form.tsx"]
        AccountEmailForm["components/account-email-form.tsx"]
        GatedPurchaseBtn["components/gated-purchase-button.tsx"]
        CertLink["components/certificate-link.tsx"]
        AccountConnect["components/account-connect.tsx"]
    end

    Browser --> Landing
    Browser --> Account
    Browser --> GalleryPg
    Browser --> Purchase
    Browser --> Offerings
    Browser --> AdminPg
    Browser --> AdminResendPg
    Browser --> ContactPg
    Browser --> ContentPgs
    Navbar -.rendered on every page except /gallery.-> Browser
    Footer -.rendered on every page except /gallery.-> Browser
    Purchase --> WalletConnect
    Purchase --> BuyFlow
    Purchase --> BetaGate

    %% ── API ROUTE LAYER (app/api/*), grouped ──────────────────────
    subgraph API["API Routes (app/api/*)"]
        direction TB

        subgraph MintBuy["Mint / Buy Flow"]
            direction TB
            ApiBuy["/api/buy"]
            ApiBuyStatus["/api/buy/status/[uuid]"]
            ApiMint["/api/mint"]
            ApiAccept["/api/accept"]
            ApiCellsCheck["/api/cells/check"]
            ApiCellsCert["/api/cells/certificate"]
            ApiCertPreview["/api/certificate/preview"]
            ApiGalleryCells["/api/gallery/cells"]
        end

        subgraph Admin["Admin Routes"]
            direction TB
            ApiAdminLogin["/api/admin/login"]
            ApiAdminStats["/api/admin/stats"]
            ApiAdminOrphaned["/api/admin/orphaned-payments"]
            ApiAdminResend["/api/admin/resend-offer"]
            ApiAdminUpload["/api/admin/upload-assets"]
            ApiAdminPreviewCert["/api/admin/preview-certificate"]
            ApiAdminGenWallet["/api/admin/generate-wallet"]
            ApiAdminGenPlaceholder["/api/admin/generate-placeholder"]
            ApiAdminArtworkPreview["/api/admin/artwork-preview"]
        end

        subgraph ContentAuth["Content / Auth Routes"]
            direction TB
            ApiContact["/api/contact"]
            ApiWaitlist["/api/waitlist"]
            ApiHolderEmail["/api/holders/update-email"]
            ApiBeta["/api/beta"]
            ApiXamanConnect["/api/xaman/connect"]
            ApiXamanStatus["/api/xaman/status/[uuid]"]
            ApiAccountWallet["/api/account/[wallet]"]
            ApiCron["/api/cron/keepalive"]
        end
    end

    WalletConnect -->|fetch| ApiXamanConnect
    WalletConnect -->|fetch| ApiXamanStatus
    BuyFlow -->|fetch| ApiCellsCheck
    BuyFlow -->|fetch| ApiCellsCert
    BuyFlow -->|fetch| ApiCertPreview
    BuyFlow -->|fetch| ApiMint
    BuyFlow -->|fetch| ApiAccept
    BuyFlow -->|fetch| ApiHolderEmail
    GalleryPg -->|fetch| ApiGalleryCells
    ContactPg -->|fetch| ApiContact
    WaitlistForm -->|fetch| ApiWaitlist
    AccountEmailForm -->|fetch| ApiHolderEmail
    BetaGate -->|fetch| ApiBeta
    AdminPg -->|fetch| ApiAdminLogin
    AdminPg -->|fetch| ApiAdminStats
    AdminPg -->|fetch| ApiAdminOrphaned
    AdminResendPg -->|"fetch (?secret= query param — see note below)"| ApiAdminResend

    %% Two pages bypass the API layer entirely and query the DB directly
    %% as async server components. Everything else goes through fetch().
    Landing -.direct server-side call, no fetch.-> SupabaseAdmin
    Account -.direct server-side call, no fetch.-> SupabaseAdmin

    ApiBuyStatus -->|internal server-to-server fetch| ApiMint

    %% ── LIB/PROTOCOL: Patina Protocol engine ──────────────────────
    subgraph Protocol["lib/protocol — Patina Protocol Engine"]
        direction TB
        Grid["grid.ts\n(defined, but not imported anywhere\nin app/, lib/, or scripts/ — currently unused)"]
        Arweave["arweave.ts"]
        Xrpl["xrpl.ts"]
        Certificate["certificate.tsx\n(next/og ImageResponse)"]
        MintLog["mint-log.ts"]
    end

    %% ── LIB/ILLIQUA: product layer ─────────────────────────────────
    subgraph Illiqua["lib/illiqua — Product Layer"]
        direction TB
        SupabaseAdmin["supabase-admin.ts\n(service-role client, server-only)"]
        SupabaseAnon["supabase.ts\n(exports getSupabase(), anon key —\nbut nothing in app/ or components/\ncurrently calls it)"]
        Xaman["xaman.ts\n(Xumm SDK, server-only)"]
    end

    MintLog -->|imports getSupabaseAdmin| SupabaseAdmin

    ApiMint --> SupabaseAdmin
    ApiMint --> Arweave
    ApiMint --> Certificate
    ApiMint --> Xrpl
    ApiBuy --> Xaman
    ApiBuyStatus --> SupabaseAdmin
    ApiBuyStatus --> Xaman
    ApiAccept --> Xaman
    ApiCellsCheck --> SupabaseAdmin
    ApiCellsCert --> SupabaseAdmin
    ApiCertPreview --> SupabaseAdmin
    ApiCertPreview --> Certificate
    ApiGalleryCells --> SupabaseAdmin
    ApiGalleryCells --> Arweave

    ApiAdminStats --> SupabaseAdmin
    ApiAdminOrphaned --> SupabaseAdmin
    ApiAdminResend --> Xaman
    ApiAdminResend --> MintLog
    ApiAdminResend --> Xrpl
    ApiAdminUpload --> SupabaseAdmin
    ApiAdminUpload --> Arweave
    ApiAdminPreviewCert --> SupabaseAdmin
    ApiAdminPreviewCert --> Certificate
    ApiAdminGenWallet --> Xrpl
    %% ApiAdminLogin, ApiAdminGenPlaceholder, ApiAdminArtworkPreview
    %% import neither lib/protocol nor lib/illiqua — self-contained
    %% (login compares against process.env.ADMIN_SECRET directly)

    ApiContact --> SupabaseAdmin
    ApiWaitlist --> SupabaseAdmin
    ApiHolderEmail --> SupabaseAdmin
    ApiXamanConnect --> Xaman
    ApiXamanStatus --> Xaman
    ApiAccountWallet --> SupabaseAdmin
    ApiCron --> SupabaseAdmin
    %% ApiBeta imports neither lib layer — reads/writes its own cookie
    %% against a hashed env var, self-contained

    %% ── EXTERNAL SERVICES ──────────────────────────────────────────
    subgraph External["External Services"]
        direction TB
        Supabase[("Supabase\nPostgres, EU region")]
        XRPL{{"XRP Ledger\n(testnet or mainnet —\nsingle Client, selected by\nXRPL_NETWORK env var)"}}
        Arweave_Irys[("Arweave\nvia @irys/arweave / @irys/sdk")]
        XamanSvc(["Xaman / XUMM"])
        ResendSvc(["Resend\n(email)"])
        VercelSvc["Vercel\n(hosting + cron)"]
    end

    SupabaseAdmin --> Supabase
    SupabaseAnon -.would connect if called.-> Supabase
    Xrpl --> XRPL
    Arweave --> Arweave_Irys
    Xaman --> XamanSvc

    %% Resend is called directly from these two routes with no lib/
    %% wrapper — unlike XRPL/Arweave/Xaman, which each have one.
    ApiContact -->|"imports resend package directly"| ResendSvc
    ApiWaitlist -->|"imports resend package directly"| ResendSvc

    VercelSvc -.triggers on schedule.-> ApiCron
    VercelSvc -.hosts.-> Frontend
    VercelSvc -.->|"hosts; sets maxDuration=60s on mint,\nbuy/status, certificate/preview"| API
```

## Notes on findings (not guesses — confirmed by reading the code)

- **`lib/protocol/grid.ts` is currently dead code.** It exports `calculateGrid()` and is a real, complete module (grid-dimension math for artwork tokenization), but nothing in `app/`, `lib/`, or `scripts/` imports it. Likely intended for onboarding a second artwork (per the roadmap's Phase 3), not yet wired in.
- **`lib/illiqua/supabase.ts`'s `getSupabase()` (anon-key client) is currently unused.** Every page and route that touches Supabase — including server components — goes through `supabase-admin.ts` (service-role key) instead. `supabase-admin.ts` does import shared *types* from `supabase.ts`, but never calls `getSupabase()` itself.
- **`app/page.tsx` and `app/account/page.tsx` bypass the API route layer.** They're async server components that call `getSupabaseAdmin()` directly, unlike the rest of the frontend, which talks to `app/api/*` via `fetch()`.
- **Resend has no `lib/` wrapper.** `app/api/contact/route.ts` and `app/api/waitlist/route.ts` both `import { Resend } from "resend"` directly, while XRPL, Arweave, and Xaman each go through a dedicated `lib/protocol` or `lib/illiqua` module.
- **`app/admin/resend/page.tsx` still sends a `?secret=` query-string param** to `/api/admin/resend-offer`. That route no longer checks it — it now authenticates via the `admin_access` HMAC cookie (added earlier this session). The query param appears vestigial.
- **Testnet vs. mainnet isn't two code paths.** `lib/protocol/xrpl.ts` creates one `xrpl.Client` pointed at whatever `process.env.XRPL_NETWORK` resolves to; the split happens at the deployment/env-var level (two separate Vercel projects / GitHub repos), not in application logic.
- **`/api/buy/status/[uuid]`** makes a server-to-server `fetch` to **`/api/mint`** (using `request.nextUrl.origin` per project convention) rather than calling mint logic as a function — confirmed via its `maxDuration: 60` entry in `vercel.json`, matched against the three routes that actually need it.
- **`/api/admin/login`, `/api/admin/generate-placeholder`, `/api/admin/artwork-preview`, and `/api/beta`** import neither `lib/protocol` nor `lib/illiqua` — they're self-contained (env-var/cookie comparisons or standalone image generation).
