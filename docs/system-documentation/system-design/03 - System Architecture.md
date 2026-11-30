# System Architecture

## Description

This diagram shows browser clients, static delivery, Supabase services, verified database paths, and external services used by Kyusiyu Student Planner.

## Purpose

Explain how students and admins receive the static application, authenticate, and access data and server functions. The application communicates directly from the browser to Supabase; Vercel serves the static site and is not an application API backend.

## Technology Stack

- **Frontend:** static HTML, CSS, vanilla JavaScript modules and scripts.
- **Browser storage:** localStorage-backed planner model and preferences; Supabase JS persists the auth session in browser storage.
- **PWA:** web manifest, service worker, installable icons, and browser notification display.
- **Hosting:** Vercel static deployment configured by `vercel.json`, including friendly redirects, security headers, and private/no-store headers for auth/app/admin pages.
- **Frontend SDK/CDNs:** Supabase JS 2.45.4, Bootstrap, Chart.js, PDF.js, and other pinned assets loaded from CDNs as applicable.
- **Backend:** Supabase Auth, Postgres/PostgREST/RPC, RLS, database functions/triggers, Storage, and Edge Functions.
- **External services:** Google OAuth; QCU website for news sync; a curriculum PDF URL in Supabase Storage. The frontend also invokes an `ai-study` Edge Function whose source is absent from this repository.

## Architecture Components

### User layer

- **Student** — approved student profile accessing the planner, study, news, calendar, and support modules.
- **Admin** — approved admin profile accessing account review, institutional calendar/events, messaging, tickets, and audit log.

### Frontend and browser layer

- Vercel serves the static files to a browser; the app has no server-rendered application tier.
- `assets/js/core/supabase-client.js` creates the browser Supabase client with the public anon key.
- Student planner CRUD is generally local-first in `storage.js`, then hydrated/synchronized through `cloud-sync.js` to PostgreSQL.
- Settings exports read saved rows from Supabase; selected settings and reminder read/dedupe state are device-local.
- The service worker uses network-first behavior for eligible same-origin pages/scripts/styles, caches static images/icons and pinned CDN resources, and never caches `/pages/auth/`, `/pages/admin/`, or `/pages/app/`. The Supabase JS SDK has its own validated network-first/cache-fallback path.

### Supabase backend layer

- **Supabase Auth:** Google OAuth, session retrieval, sign-out, and auth callback.
- **Supabase API/PostgREST:** receives authenticated table reads/writes and RPC calls directly from the browser.
- **PostgreSQL:** stores profile, planner, AI, admin, support, calendar, preferences, and news data; exact baseline schema coverage is incomplete in the repository.
- **RLS:** enforces approved-user, owner, recipient, and admin row access where policies are defined.
- **Database functions and triggers:** profile completion, account status, admin operations, reset, ownership/semester guards, audit writes, and news sync locking.
- **Supabase Storage:** frontend curriculum module fetches curriculum PDF files from a public `curriculum` Storage URL. Bucket configuration and policies are not defined in the committed repository.
- **Edge Functions present:** `admin-delete-account` and `sync-qcu-news`.
- **Edge Function referenced but absent:** frontend calls `ai-study`; no implementation is present in this checkout, so its authorization, persistence, and downstream AI provider path are not verifiable here.

## System Communication Flow

1. Student or admin loads the static site from Vercel in a browser. Vercel delivers files and redirects; it does not receive planner API calls as an app backend.
2. Browser code starts Google OAuth through Supabase Auth. Google returns the OAuth result through Supabase, then the browser callback retrieves a Supabase session and reads the matching `profiles` row. Approval and role checks decide protected access.
3. Browser Supabase client sends direct authenticated PostgREST queries and RPC requests to Supabase. Supabase validates the session/JWT, applies RLS, then PostgreSQL functions/triggers enforce additional ownership, semester, and admin conditions. Results return through Supabase to the browser.
4. Local-first planner modules save changes to localStorage and queue synchronization to user-scoped PostgreSQL tables. A successful sync updates local sync status. Sign-out waits for pending sync and clears the private local cache after Supabase Auth signs out.
5. Account deletion and QCU news sync use Supabase Edge Functions. The deletion function verifies an approved admin and rejected target before invoking the database cleanup RPC. The news function fetches QCU publications, coordinates a database sync lock, and updates cached article rows.
6. Calendar and curriculum modules read university event rows and curriculum PDF files from Supabase. The public curriculum bucket itself is referenced by frontend URL and is not provisioned in committed SQL.
7. AI tools invoke the named `ai-study` function. The client also uses Supabase tables/RPCs for saved AI history and generated materials, but the function and AI save RPC definitions are absent from the repository.

## Diagram Source

```mermaid
flowchart LR
    Student[Student] --> Browser
    Admin[Admin] --> Browser

    subgraph Delivery[Static hosting and content delivery]
        Vercel[Vercel static hosting and CDN]
        CDN[CDN assets: Supabase JS, Bootstrap, Chart.js, PDF.js]
    end

    subgraph Client[User browser]
        Browser[HTML, CSS, JavaScript app]
        SW[Service worker and PWA shell]
        Local[(localStorage: planner DB, preferences, reminder state)]
        ClientSDK[Supabase JS client with public anon key]
        CloudSync[CloudSync local-first hydration and sync]
        Browser --> SW
        Browser --> Local
        Browser --> ClientSDK
        Browser --> CloudSync
        CloudSync --> Local
        CloudSync --> ClientSDK
    end

    Vercel -->|HTTPS: static pages/assets| Browser
    CDN -->|HTTPS: libraries/fonts| Browser

    subgraph Supabase[Supabase project]
        Auth[Supabase Auth]
        API[PostgREST and RPC API]
        DB[(PostgreSQL)]
        RLS[RLS policies]
        Functions[Database functions and triggers]
        Storage[Storage: public curriculum PDF URL]
        DeleteFn[Edge Function: admin-delete-account]
        NewsFn[Edge Function: sync-qcu-news]
        AIFn[Edge Function: ai-study<br/>Referenced by frontend; source absent]

        API --> RLS
        RLS --> DB
        DB --> Functions
        Functions --> DB
        DeleteFn -->|Caller JWT plus privileged cleanup path| Auth
        DeleteFn -->|admin_delete_rejected_account RPC| DB
        NewsFn -->|claim lock and service-role writes| DB
    end

    ClientSDK -->|OAuth/session requests| Auth
    Auth -->|OAuth redirect/result| Browser
    Auth <-->|OAuth identity exchange| Google[Google OAuth]
    ClientSDK -->|JWT-authenticated SELECT/INSERT/UPDATE/DELETE/RPC| API
    API -->|RLS-filtered rows/results| ClientSDK
    ClientSDK -->|Invoke with user JWT| DeleteFn
    ClientSDK -->|Invoke sync| NewsFn
    ClientSDK -.->|Invoke; implementation unavailable| AIFn
    ClientSDK -->|Fetch curriculum PDF| Storage
    Storage -->|PDF bytes| Browser
    NewsFn -->|Fetch public articles| QCU[QCU website]
    AIFn -.->|Downstream provider not verified in this repository| AIProvider[AI provider]

    Browser -->|rendered pages and status| Student
    Browser -->|rendered pages and admin actions| Admin
```

## Security and Data Access

- The browser contains only the public Supabase anon key. Row-level policies and database functions enforce data access; the frontend also guards protected routes, but UI guards are not the database security boundary.
- Google OAuth is brokered through Supabase Auth. The browser receives a Supabase session and uses it for subsequent direct API calls.
- Student data paths are user-scoped and usually require an approved profile. Admin functions independently check for an approved admin role. Support-ticket notes are admin-only; message recipients can change only their own read state.
- `admin-delete-account` holds its service-role credential server-side in Edge Function secrets. It checks caller identity/role and target rejection status before calling the database cleanup function.
- `sync-qcu-news` performs server-side source fetching and service-role writes; its synchronization lock is protected for server role access.
- Public curriculum PDF reads use the hosted Storage URL. This repository does not establish the bucket's live visibility policy.
- AI endpoint behavior and provider traffic cannot be audited from this checkout because `ai-study` is not included. The dashed architecture path marks that uncertainty rather than treating it as verified server behavior.
- Auth, admin, and app HTML routes are explicitly excluded from service-worker cache and receive private/no-store Vercel headers. Static public resources and selected CDN content may be cached.
