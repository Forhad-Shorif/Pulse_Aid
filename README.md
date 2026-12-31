<div align="center">

# 🩸 PulseAid — Blood Donation & Emergency Coordination Platform

**Clinical clarity. Human warmth. Zero-brokerage blood coordination across all 64 districts of Bangladesh.**

[![Frontend](https://img.shields.io/badge/Frontend-Next.js%2016-111827?style=for-the-badge&logo=next.js&logoColor=white)](https://github.com/Forhad-Shorif/Pulse_Aid)
[![Backend](https://img.shields.io/badge/Backend-Express%205-0f766e?style=for-the-badge&logo=express&logoColor=white)](https://github.com/Forhad-Shorif/Pulse_Aid_Server)
[![Database](https://img.shields.io/badge/Database-MongoDB-15803d?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Auth](https://img.shields.io/badge/Auth-Better%20Auth-ef4444?style=for-the-badge&logo=betterauth&logoColor=white)](https://www.better-auth.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

[Frontend Repository](https://github.com/Forhad-Shorif/Pulse_Aid) • [Backend Repository](https://github.com/Forhad-Shorif/Pulse_Aid_Server)

</div>

---

## Overview

**PulseAid** is a full-stack blood donation and emergency donor-coordination platform for **patients, voluntary donors, field volunteers, and platform administrators** across Bangladesh. It connects donors with patients and hospitals, coordinates live availability, publishes blood camps and urgent notices, and keeps moderation and messaging auditable — under a strict **zero-brokerage** policy.

The frontend is a Next.js App Router app with a warm clinical-crimson design system and full dark mode. The backend is a separate Express 5 + MongoDB API using Better Auth, server-owned RBAC, rate limiting, and modular domain services.

**Core principles:** zero brokerage • privacy by default (contact sharing only with explicit consent) • server-enforced role access • honest loading/empty/error states (no fabricated counts) • mobile-first responsiveness down to 400px • auditable status workflows with audit logs.

---

## Tech Stack

| Layer | Frontend (`Pulse_Aid`) | Backend (`Pulse_Aid_Server`) |
|---|---|---|
| Runtime | Next.js 16.5 (App Router), React 19.3, TypeScript (strict) | Node.js ≥ 22, TypeScript ESM, Express 5 |
| Data | `useApiQuery` + typed API modules, Better Auth React client | MongoDB native driver (no Mongoose), Better Auth + MongoDB adapter |
| Validation | Zod form schemas | Zod per-module schemas |
| UI / Security | Tailwind CSS 4, shadcn/Base UI, Lucide, `react-hot-toast`, `tw-animate-css` | Helmet, CORS allowlist, `express-rate-limit`, Pino + `pino-http` |
| Integrations | ImageBB uploads (via backend proxy), chatbot drawer | SSLCommerz, Stripe Checkout + signed webhooks, Gemini (`@google/genai`), ImageBB |
| Dev tooling | ESLint, TypeScript | tsx, ESLint, Prettier, Vitest, Supertest |

**Fonts:** `Mulish` (headings), `Instrument Sans` (body), `Spline Sans Mono` (data/timestamps).

---

## Architecture & Data Flow

```text
Next.js Frontend (port 3000)        /api/* rewrite        Express API (port 8000)
├── App Router pages            ───────────────────────►  ├── /api/auth/*   Better Auth
├── Role dashboards (server-checked)                      ├── /api/v1/*     Business API
└── Public guides & search                                ├── Helmet + CORS + rate limits
                                                          ├── Zod + server RBAC
                                                          └── MongoDB (Atlas or local)
```

- `next.config.ts` rewrites `/api/:path*` to the backend origin, keeping session cookies first-party; `/login` and `/register` redirect to canonical `/log-in` and `/registration`.
- Business endpoints live under `/api/v1/*`; auth under `/api/auth/*`; `/health/live` (no DB) and `/health/ready` (MongoDB state) are public probes.
- The backend exports an Express app for local Node serving and Vercel serverless runtime.
- Frontend env uses the backend origin (`NEXT_PUBLIC_API_BASE_URL`), not the `/api/v1` suffix.

---

## Project Structure

```text
Pulse_Aid/                              Pulse_Aid_Server/
├── Docs/  Figma/  public/              ├── src/app.ts, server.ts
├── src/app/                            ├── src/config/        # auth, env, origins
│   ├── (auth)/ (home)/                 ├── src/db/            # client, collections, indexes
│   ├── (secret)/ (service)/            ├── src/lib/           # errors, response, audit, pagination
│   │   └── dashboard/{admin,volunteers,donors}
│   └── layout.tsx                      ├── src/middleware/    # auth guards, rate limit, errors
├── src/components/                     ├── src/modules/       # admin, analytics, announcements,
│   ├── Authentication/ Dashboards/     │                      # availability, blood-camps, chatbot,
│   ├── Home-Page/ Service/ shared/ ui/ │                      # contact-messages, donations, donors,
├── src/features/ hooks/                │                      # fundings, messages, payments,
├── src/lib/{api,auth,constants,types,  │                      # reports, requests, reviews,
│            validation}/               │                      # uploads, users
├── src/styles/globals.css              ├── src/routes/index.ts # /api/v1 registry
└── next.config.ts                      └── tests/             # Vitest/Supertest folders (placeholders — add suites)
```

Collections/indexes are defined in `src/db/collections.ts` and `src/db/indexes.ts` and created on startup.

---

## Routes & Page Map

**Public:** `/` (hero, quick search, urgent requests, availability preview, compatibility, reviews, contact) • `/donation-requests` + `/donation-requests/[id]` • `/live-availability` + `/live-availability/[id]` • `/search-donors` • `/funding` • `/reviews` (approved, 20/page) • `/safety-guide` • `/blood-compatibility` • `/privacy-verification` • `/unaccess` • `/unauthorized`

**Auth:** `/log-in` (sign in) • `/registration` (creates donor account; min password 8 chars). Signed-in visitors are redirected back to their previous in-app page or role dashboard.

| Portal (`/dashboard/{role}`) | Pages relative to portal root |
|---|---|
| **Donors** | `/` overview, `/my-donation-requests`, `/create-donation-request`, `/my-donations`, `/blood-camps`, `/important-announcements`, `/messages`, `/reports`, `/profile` |
| **Volunteers** | `/` overview, `/all-blood-donation-requests`, `/live-posts`, `/blood-camp-announcements`, `/important-announcements`, `/messages`, `/reports`, `/reviews`, `/profile` |
| **Admin** | `/` overview, `/all-users`, `/all-blood-donation-requests`, `/live-posts`, `/messages`, `/reports`, `/profile` |

**Admin-only helpers:** `/userinfo` redirects active admins to `/dashboard/admin/all-users` (guests → `/unauthorized`, non-admins → `/unaccess`); `/userinfo/[id]` is a read-only user/profile view. Every dashboard route is protected by server-side session and role checks (`DashboardRoleGate`).

---

## Features

**Public**
- Search donors in two consent-aware modes: consenting registered donors (profile fields only, contact stays private) and live availability posts with explicit phone/email opt-in.
- Donation requests directory/detail with acceptance flow for signed-in donors; guests see requester contact details directly.
- Blood camps interest toggle, announcements, funding page (`SSLCommerz` + `Stripe` hosted checkout in BDT), approved reviews (home latest 4; `/reviews` latest 20/page) with likes.
- Bilingual Gemini chatbot drawer, gated by `NEXT_PUBLIC_CHATBOT_ENABLED`; returns 503 when backend config is incomplete.

**Donor**
- Overview with 90-day recovery context; create/edit/delete requests while `pending`; accept requests.
- My Donations with status tabs (`all`, `in_progress`, `done`, `canceled`) and cancel/release for in-progress commitments.
- Live availability posts with consent toggle; camp interest; announcements; donor → volunteer messaging; submit/track reports; profile + personal details + avatar upload.

**Volunteer**
- Request queue with filters and status workflow; live posts monitor.
- Create/edit/delete/publish blood camps and important announcements.
- Review moderation (approve/reject; only approved reviews are public).
- Role-aware inbox: donor/admin threads + public contact-message inbox (**Post to Important Notices**, **Mark Reviewed**, delete).
- Reports: verify (`under_review`) or dismiss submitted reports; escalate (`escalated`) valid cases.

**Admin**
- All Users: inspect profiles, change role (`donors` / `volunteers` / `admin`) and status (`active` / `blocked`); owner admin is protected from block/role changes.
- Full request oversight and delete controls; live posts monitor; admin inbox (all volunteers / my chats tabs).
- Reports: final **Resolve** (`resolved`) or **Dismiss** (`dismissed`) after volunteer review (admins may also escalate).
- Self-registration always creates a **donor** (`donors` + `active`); role/status are server-owned and admin-managed.

**Auth & platform**
- Better Auth email/password sessions through the `/api/*` proxy; `/log-in` and `/registration` redirect signed-in users away; sign-out confirmation dialog.
- Messaging: participant-scoped threads with search, pinned composer, auto-scroll, read/review state; volunteers/admins can close threads; authors can delete own messages/threads.
- Uploads: signed-in avatars (JPG/PNG/WebP ≤ 2 MB) and public guest funding photos (≤ 512 KB) through ImageBB with server-side key; uploads validate MIME, signature, and byte cap.
- Dark mode persists via `localStorage.theme` with pre-hydration script (no flash).

---

## API Surface

All business endpoints are mounted under `/api/v1`; browser clients call the frontend origin (`/api/*`).

| Base path | Access | Key operations |
|---|---|---|
| `/api/auth/*` | Public / session | Better Auth sign-up, sign-in, sign-out, `get-session` |
| `/api/v1/users` | Signed-in | Own profile (`/me`, `/me/profile`) |
| `/api/v1/uploads` | Mixed | `POST /avatar` (signed-in, ≤ 2 MB); `POST /funding-image` (public, ≤ 512 KB, limited) |
| `/api/v1/requests` | Mixed | Public pending list/detail; donor create/update/delete pending; donor accept (`POST /:id/accept`); volunteer status (`PATCH /:id/status`) |
| `/api/v1/donations` | Donor | Own commitments (`/mine`, `/my`), cancel/status (`PATCH /:id/cancel`, `/:id/status`) |
| `/api/v1/donors/search` | Public | Active, consenting donor search by blood group, district, upazila, compatibility |
| `/api/v1/availability` | Mixed | Public active/consented feed + detail; donor `/my` CRUD |
| `/api/v1/blood-camps` | Mixed | Public published camps; donor interest toggle (`POST`/`DELETE /:id/interest`); volunteer `/mine` CRUD |
| `/api/v1/announcements` | Mixed | Public donor feed; volunteer `/mine` CRUD |
| `/api/v1/messages` | Signed-in | Participant-scoped threads, messages, read state; staff can close; participants delete own items |
| `/api/v1/reports` | Mixed | Submit + own history; volunteer/admin queue and review actions |
| `/api/v1/contact-messages` | Mixed | Public contact submission; staff list/review/delete |
| `/api/v1/reviews` | Mixed | Public approved list, submit, like; staff moderation queue and status update |
| `/api/v1/payments` | Mixed | Public checkout (`POST /checkout`), SSLCommerz callbacks (`/sslcommerz/*`), Stripe success/cancel/webhook (`/stripe/*`) |
| `/api/v1/fundings` | Mixed | Public verified ledger (`GET /recent`); signed-in own history (`GET /my`) |
| `/api/v1/analytics` | Staff | Volunteer/admin dashboard aggregates (`/volunteer`, `/admin`) |
| `/api/v1/admin` | Admin | Users + role/status, request oversight, camp/announcement/review moderation, threads, payments, audit logs |
| `/api/v1/chatbot/messages` | Public | Bilingual assistant turn (rate-limited; 503 if unconfigured) |
| `/health/live`, `/health/ready` | Public | Liveness / MongoDB readiness probes |

**Payment rules (server-enforced):** amount `100`–`1,000,000` BDT; gateway `sslcommerz` (default) or `stripe`; guest checkout requires name + email and only accepts ImageBB-hosted photos; signed-in checkout uses the account profile; successful payments write one verified `fundings` ledger row per transaction, with idempotent duplicate-callback handling; amount/currency are verified against the stored transaction before crediting.

---

## Data Model & Status Workflows

| Domain | Collection(s) | Statuses & key rules |
|---|---|---|
| Auth users/profiles | Better Auth user collection + `User_Profile` | `role`: `donors`/`volunteers`/`admin`; `status`: `active`/`blocked`; search consent defaults to `false` |
| Donation requests | `Donations_Request` | `pending` → `inprogress` (API: `in_progress`) → `done`/`canceled`; owner edits/deletes only while `pending` |
| Donation commitments | `Donations` | `inprogress` → `done`/`canceled`; one per donor per request (unique index) |
| Live availability | `Donor_Availability` | `active`/`paused`; public feed shows only active posts with `consentToShowContact: true` from active accounts |
| Blood camps | `Blood_Camps`, `Camp_Interests` | Camps `draft`/`published`/`completed`/`canceled`; one interest per donor per camp |
| Announcements | `Announcements` | `draft`/`published`/`archived`; public shows published, unexpired notices for audience `all` or `donor` |
| Messaging | `Message_Threads`, `Message` | Threads `open`/`closed`; participants only |
| Public inquiries | `contactMessages` | `new`/`reviewed`; soft-delete metadata retained |
| Community reviews | `reviews` | `pending`/`approved`/`rejected`; public reads `approved` only; likes in `likedBy` (user id or visitor id) |
| Moderation reports | `Reports` | `submitted` → `under_review` → `escalated` → `resolved`/`dismissed`; volunteers verify/escalate/dismiss; only admins resolve |
| Payments | `paymentTransactions` | `initiated`/`pending`/`successful`/`failed`/`canceled`/`refunded`; no card data or raw payloads |
| Funding ledger | `fundings` | `successful`/`refunded`; one row per transaction (unique index) |
| Audit trail | `auditLogs` | Append-only: actor, action, target type/id, metadata, request id |

**Rate limits & caps:** contact form 5/10 min/IP • review submit 5/10 min/IP • review like 60/10 min/IP • checkout 30/10 min/IP • funding image upload 10/10 min/IP • chatbot configurable via `CHATBOT_RATE_LIMIT_WINDOW_MS` / `CHATBOT_RATE_LIMIT_MAX` (default 10 per 60s, max 2,000 input chars) • avatar ≤ 2 MB, funding image ≤ 512 KB (JPG/PNG/WebP).

**Audit coverage:** user role/status changes, request moderation, camp/announcement status changes, report decisions, and review moderation.

---

## Getting Started

**Prerequisites:** Node.js 22+, npm, MongoDB (Atlas or local). Optional by feature: ImageBB key, SSLCommerz/Stripe credentials, Gemini API key.

```bash
git clone https://github.com/Forhad-Shorif/Pulse_Aid.git
git clone https://github.com/Forhad-Shorif/Pulse_Aid_Server.git

# Backend → http://localhost:8000
cd Pulse_Aid_Server && npm install && cp .env.example .env
npm run dev

# Frontend → http://localhost:3000
cd ../Pulse_Aid && npm install && cp .env.example .env.local
npm run dev
```

Fill backend `.env` with `MONGODB_CONNECTION_STRING` and `BETTER_AUTH_SECRET`; set frontend `.env.local` to `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` and `NEXT_PUBLIC_APP_BASE_URL=http://localhost:3000`. Verify health at `/health/live` and `/health/ready`.

> Never commit `.env`, `.env.local`, or provider secrets. Only `NEXT_PUBLIC_*` values belong in the frontend.

### Environment Variables

**Frontend (`.env.example`):**

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Yes (prod build) | Backend origin; dev falls back to `http://localhost:8000`; production builds fail fast if missing |
| `NEXT_PUBLIC_APP_BASE_URL` | Yes | Public frontend origin |
| `NEXT_PUBLIC_CHATBOT_ENABLED` | No | `true` reveals the assistant; backend chatbot must also be configured |

**Backend (`.env.example`):**

| Group | Variables |
|---|---|
| Runtime & URLs | `NODE_ENV`, `PORT`, `LOG_LEVEL`, `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_APP_BASE_URL` |
| Database | `MONGODB_CONNECTION_STRING` (required; DB name from URI path, else `Pulse_Aid`) |
| Auth | `BETTER_AUTH_SECRET` (required in production), `BETTER_AUTH_URL`, `BETTER_AUTH_TRUSTED_ORIGINS`, `JWT_ISSUER`, `JWT_AUDIENCE` |
| Uploads | `NEXT_PUBLIC_IMGBB_API_KEY` (read server-side only) |
| SSLCommerz | `PAYMENT_PROVIDER`, `PAYMENT_STORE_ID`, `PAYMENT_STORE_PASSWORD`, `PAYMENT_SUCCESS_URL`, `PAYMENT_FAIL_URL`, `PAYMENT_CANCEL_URL`, `PAYMENT_IPN_URL`, `PAYMENT_IS_LIVE` |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| Chatbot | `CHATBOT_ENABLED`, `CHATBOT_PROVIDER`, `CHATBOT_API_KEY`, `CHATBOT_MODEL`, `CHATBOT_API_BASE_URL`, `CHATBOT_TIMEOUT_MS`, `CHATBOT_MAX_OUTPUT_TOKENS`, `CHATBOT_MAX_INPUT_CHARS`, `CHATBOT_RATE_LIMIT_WINDOW_MS`, `CHATBOT_RATE_LIMIT_MAX` |

**Defaults:** `PORT=8000`, `BETTER_AUTH_URL=http://localhost:8000`, `NEXT_PUBLIC_APP_BASE_URL=http://localhost:3000` (merged with trusted origins for CORS), `PAYMENT_PROVIDER=sslcommerz` (missing keys disable checkout at request time), `CHATBOT_ENABLED=false` (needs `CHATBOT_PROVIDER=google`, `CHATBOT_API_KEY`, `CHATBOT_MODEL`; defaults `CHATBOT_TIMEOUT_MS=45000`, `CHATBOT_MAX_OUTPUT_TOKENS=512`, `CHATBOT_MAX_INPUT_CHARS=2000`).

### Scripts

| Repo | Commands |
|---|---|
| Frontend | `dev` · `build` · `start` · `lint` · type check `npx tsc --noEmit` |
| Backend | `dev` (tsx watch) · `build` · `start` · `typecheck` · `lint` · `format` · `test` / `test:coverage` (Vitest; `tests/` are placeholders — add suites) |

---

## Design System

| Token | Light | Dark (plum-noir) |
|---|---|---|
| `--background` / `--foreground` | `#FFF8F7` / `#271816` | `#1C1524` / `#F8EFF5` |
| `--primary` | `#93000B` | `#FF9A8D` (fg `#36060F`) |
| `--surface-lowest` / `--surface-low` / `--surface-container` | `#FFFFFF` / `#FFF0EE` / `#FFE9E6` | `#241B2E` / `#2C2237` / `#352942` |
| `--outline-variant` | `#E4BEB9` | `#4F3C60` |
| `--success` / `--warning` / `--info` / `--danger` | `#15803D` / `#B45309` / `#0369A1` / `#BA1A1A` | `#7FE0B0` / `#FFC773` / `#7CC7FF` / `#FF9A90` |

- **Cards & buttons:** semantic borders, subtle dark gradients, glow cards on home/listings, `pulse-btn` gradient primary, danger-token destructive actions.
- **Dialogs:** shadcn/Base UI with shared `ConfirmDialog` for destructive actions and centered sign-out confirmation.
- **Responsive:** `xl` desktop sidebar + slide-over mobile nav; mobile dashboards use compact spacing, 2-column detail grids, and card lists instead of wide tables.
- **Accessibility:** skip link, semantic landmarks, visible focus rings, labeled controls, keyboard-friendly dialogs.

---

## Security & Privacy

- Auth via Better Auth (passwords hashed; min length 8); server guards fail closed if session checks fail.
- Roles/status are server-owned; dashboard guards are UX-only and every API route enforces access. `requireRole()` rejects blocked accounts even on signed-in routes.
- Ownership checks on user-owned update/delete actions; admin moderation endpoints separate.
- Cookies: production `Secure` + `SameSite=None` (cross-origin Vercel frontend/backend); local `SameSite=Lax`.
- Privacy: registered donor search returns active consenting profiles without phone/email; live availability contact needs explicit consent; personal details stay private; public funding rows show only donor name/image snapshot.
- Validation & abuse: Zod across forms/modules; uploads verify MIME, file signature, non-empty body, byte cap; Helmet, CORS allowlist, per-IP rate limits, bounded chatbot history/input/output.
- Payments: hosted providers only, server-side verification, signature validation for Stripe webhooks, idempotent ledger writes, no card data or raw payloads stored.
- Secrets live only in backend env; sanitized error envelopes and Pino structured logs (no stack traces/provider internals to clients).

---

## Verification

```bash
# Frontend
npx tsc --noEmit && npm run lint && npm run build

# Backend
npm run typecheck && npm run lint && npm run test && npm run build
```

Manual smoke checklist: public pages light/dark at ~400px/tablet/desktop with no horizontal overflow • register (donor) → login → dashboard → logout confirm; admin promotes role → re-login sees volunteer/admin portal • donor request create/edit/delete pending + accept/cancel commitment • volunteer request status, camp/notice publish, review moderation, contact inbox, report verify/escalate/dismiss • admin role/status change, block/unblock, request oversight, resolve/dismiss report, open thread • funding sandbox checkout success/fail/cancel • `/safety-guide`, `/blood-compatibility`, `/privacy-verification` interactive on mobile.

---

## Contributing

Branch from `main`; keep changes scoped and consistent with existing structure, naming, and semantic tokens; never commit `.env` files or secrets; update docs when API contracts, env keys, or workflows change; run type checks/lint/smoke checks; open a PR with a concise summary, UI screenshots, and test notes.

---

## Repository Links

- **Frontend:** [github.com/Forhad-Shorif/Pulse_Aid](https://github.com/Forhad-Shorif/Pulse_Aid) — product/UX docs in `Docs/`, design references in `Figma/`
- **Backend:** [github.com/Forhad-Shorif/Pulse_Aid_Server](https://github.com/Forhad-Shorif/Pulse_Aid_Server) — API/chatbot specs in `Docs/`

<div align="center">

**PulseAid** — connecting voluntary donors with patients and hospitals across Bangladesh, one verified request at a time.

</div>
