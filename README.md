<div align="center">

# 🩸 PulseAid — Blood Donation & Emergency Coordination Platform

**Clinical clarity. Human warmth. Zero-brokerage blood coordination across all 64 districts of Bangladesh.**

[![Frontend](https://img.shields.io/badge/Frontend-Next.js%2016-111827?style=for-the-badge&logo=next.js&logoColor=white)](https://github.com/Forhad-Shorif/Pulse_Aid)
[![Backend](https://img.shields.io/badge/Backend-Express%205-0f766e?style=for-the-badge&logo=express&logoColor=white)](https://github.com/Forhad-Shorif/Pulse_Aid_Server)
[![Database](https://img.shields.io/badge/Database-MongoDB-15803d?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Auth](https://img.shields.io/badge/Auth-Better%20Auth-ef4444?style=for-the-badge&logo=betterauth&logoColor=white)](https://www.better-auth.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

[Frontend Repository](https://github.com/Forhad-Shorif/Pulse_Aid) •
[Backend Repository](https://github.com/Forhad-Shorif/Pulse_Aid_Server)

</div>

---

## Overview

**PulseAid** is a full-stack blood donation and emergency donor-coordination platform built for **patients, voluntary donors, field volunteers, and platform administrators** across Bangladesh. It connects verified donors with hospitals and patients, coordinates live donor availability, publishes blood camps and urgent notices, and keeps every moderation and communication flow auditable — with a strict **zero-brokerage** policy.

The frontend is a Next.js App Router application with a warm clinical crimson design system and full dark-mode support. The backend is a separate Express 5 + MongoDB API using Better Auth for identity, role-based access control, rate limiting, and modular domain services.

### Core principles

- **Zero brokerage:** blood donation is voluntary; commercial solicitation and fake requests are moderated and blocked.
- **Privacy by default:** donor contact details are hidden from public registered search; availability contact info is shown only when the donor explicitly opts in.
- **Role-scoped access:** donor, volunteer, and admin capabilities are enforced on the server, not just in the UI.
- **Honest states:** loading, empty, and error states are backed by real API data; where data is not yet available, the UI shows dashes/empty states instead of fabricated counts.
- **Mobile-first usability:** compact dashboards, tap-friendly controls, and no horizontal overflow down to 400px width.
- **Auditable moderation:** reports, reviews, requests, camps, notices, and admin actions follow explicit status workflows, with append-only audit logs on staff actions.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture & Data Flow](#architecture--data-flow)
- [Project Structure](#project-structure)
- [Routes & Page Map](#routes--page-map)
- [API Surface](#api-surface)
- [Data Model & Status Workflows](#data-model--status-workflows)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Design System](#design-system)
- [Security & Privacy](#security--privacy)
- [Quality Checks & Verification](#quality-checks--verification)
- [Contributing](#contributing)
- [Repository Links](#repository-links)

---

## Key Features

### 🌐 Public discovery

- **Home page:** hero search, live donor availability preview, urgent blood requests, blood-group compatibility checker, approved community reviews, and an urgent coordination contact form.
- **Donation requests:** filterable public directory with request detail pages, hospital/location/schedule context, and donation acceptance flow for authenticated donors.
- **Live availability:** public directory and detail pages for active donor availability posts that have consent enabled.
- **Search donors:** two consent-aware modes — consenting registered donors (profile fields only; contact details stay private) and live availability posts where the donor explicitly opted into sharing phone/email.
- **Funding:** transparent support-funding page with SSLCommerz and Stripe hosted checkout options.
- **Community reviews:** public approved reviews on the home page (latest 4) and paginated `/reviews` page (latest 20 per page), with likes and submission form.
- **Footer-linked service pages:** mobile-polished `/safety-guide`, `/blood-compatibility`, and `/privacy-verification` guides, including a full mobile card view of the 8-group compatibility matrix.
- **AI assistant:** bilingual PulseAid chatbot drawer powered by the backend Gemini integration, gated by `NEXT_PUBLIC_CHATBOT_ENABLED`.

### 🩸 Donor portal (`/dashboard/donors`)

- Overview with request/donation shortcuts and 90-day recovery window context.
- Create, view, edit, and delete donation requests while status is pending.
- My Donations: accepted donation commitments with status tabs (`all`, `in_progress`, `done`, `canceled`) and a cancel/release action for in-progress commitments.
- Live blood availability posts with explicit contact-sharing consent toggle.
- Blood camps: browse upcoming camps and mark interest.
- Important announcements: published notices from volunteers.
- Messages: donor → volunteer threads with pinned composer and scrollable thread workspace.
- Reports: submit and track moderation reports.
- Profile: locked primary email, editable personal details, location/blood group updates, avatar upload.

### 🤝 Volunteer portal (`/dashboard/volunteers`)

- Overview dashboard with queue metrics and quick navigation.
- All blood donation requests: filter by status/blood group/search and update request statuses.
- Live posts monitor for active donor availability.
- Blood camp announcements: create, edit, delete, and publish camps.
- Important announcements: publish urgent notices and policies.
- Community reviews moderation: approve or reject submitted reviews; approved reviews appear on public pages.
- Messages:
  - Donor & Admin threads in a role-aware inbox.
  - Public messages inbox from the home contact form with **Post to Important Notices**, **Mark Reviewed**, and delete actions.
- Reports: review submitted reports (verify or dismiss) and escalate valid cases to admins.
- Profile: shared profile and personal details management.

### 🛡️ Admin portal (`/dashboard/admin`)

- Overview dashboard with platform activity summaries.
- All users: search/filter users, inspect profiles, change roles, block/unblock accounts.
- All blood donation requests: full oversight, status updates, and delete controls.
- Live posts monitor.
- Messages: admin inbox with volunteer threads.
- Reports: review the moderation queue and apply final admin decisions (**Resolve Report** / **Dismiss Report** / **Escalate Report**) after volunteer review.
- Profile: shared profile and personal details management.
- Backend admin API also exposes camp/announcement/review status moderation, payment history, and audit logs under `/api/v1/admin` (see [API Surface](#api-surface)).

### 🔐 Authentication & account access

- Email/password registration and login using Better Auth (minimum password length: 8 characters).
- Self-registration always creates a **donor** account (`donors` role, `active` status). `role` and `status` are server-owned fields and can only be changed by an admin from **All Users**.
- First-party session cookie through the frontend `/api/*` proxy; signed-in visitors landing on `/log-in` or `/registration` are redirected back to their previous in-app page or role dashboard.
- Server-side route guards (`DashboardRoleGate`) and dedicated `/unauthorized` (no session) and `/unaccess` (wrong role or blocked account) pages.
- Sign-out with centered confirmation dialog.

### ⚙️ Platform capabilities

- **Messaging:** role-scoped thread workspaces with search, pinned composer, auto-scroll, and read/review state. Threads are participant-scoped and can be closed by volunteers/admins.
- **Moderation flow:** donor report (`submitted`) → volunteer verify (`under_review`) → escalate (`escalated`) → admin final resolve (`resolved`) or dismiss (`dismissed`). Volunteers can also dismiss a submitted/under-review report; only admins can resolve one.
- **Payments:** SSLCommerz and Stripe hosted checkout in BDT; callbacks and webhooks are re-verified server-side before writing the verified funding ledger.
- **File uploads:** avatar uploads (JPG/PNG/WebP ≤ 2 MB, signed-in users) and optional guest funding photos (≤ 512 KB) through ImageBB using server-held keys.
- **Location data:** Bangladesh district and upazila reference datasets used across search, registration, and profiles.
- **Dark mode:** persistent light/dark theme (`localStorage.theme`) with no-flash pre-hydration initialization and a deep plum-noir dark palette across public pages, auth, dashboards, dialogs, and chatbot.
- **Security hardening:** Helmet headers, explicit CORS trusted-origin allowlist, per-IP rate limits on public writes/checkout/chatbot, Zod validation, sanitized error envelopes, and structured Pino logging.
- **Audit trail:** user role/status changes, request moderation, camp/announcement status changes, report decisions, and review moderation write append-only audit records with actor, target, action, and request id.

---

## Tech Stack

### Frontend — `Pulse_Aid`

| Layer | Technology |
|---|---|
| Framework | Next.js 16.5 (App Router, Turbopack dev) |
| UI runtime | React 19.3, TypeScript (strict) |
| Styling | Tailwind CSS 4, custom semantic design tokens, `tw-animate-css` |
| Components | shadcn/ui + Base UI primitives, Lucide icons |
| Forms & validation | Zod validation schemas |
| Auth client | Better Auth React client |
| Data fetching | Shared `useApiQuery` hook and typed API modules |
| Notifications | `react-hot-toast` |
| Theme | CSS variables + pre-hydration theme script (`localStorage` key `theme`) |
| Fonts | `Mulish` headings, `Instrument Sans` body, `Spline Sans Mono` data |

### Backend — `Pulse_Aid_Server`

| Layer | Technology |
|---|---|
| Runtime | Node.js ≥ 22, TypeScript ESM |
| Framework | Express 5 |
| Database | MongoDB native driver (no Mongoose), MongoDB Atlas compatible |
| Auth | Better Auth with MongoDB adapter, cookie sessions, `/api/auth/*` |
| Validation | Zod schemas per module |
| Security | Helmet, CORS allowlist, `express-rate-limit`, server-owned RBAC |
| Logging | Pino + `pino-http` |
| Payments | SSLCommerz, Stripe Checkout + signed webhooks |
| AI chatbot | `@google/genai` (Gemini) with bounded input/output and timeout handling |
| Uploads | ImageBB API integration |
| Dev tooling | tsx, ESLint, Prettier, Vitest, Supertest |

### Services & external integrations

- **MongoDB** for users, profiles, requests, donations, availability, camps, announcements, messages, reports, reviews, funding, and audit logs.
- **Better Auth** for identity, password hashing, and sessions.
- **ImageBB** for avatar and optional funding-photo image hosting (server-side key).
- **SSLCommerz** and **Stripe** for hosted funding payments.
- **Google Gemini** for the PulseAid assistant.

---

## Architecture & Data Flow

PulseAid uses two independent repositories:

```text
┌──────────────────────────────┐          ┌──────────────────────────────┐
│  Next.js Frontend (port 3000)│          │  Express API (port 8000)     │
│                              │  /api/*  │                              │
│  App Router pages            ├─────────►│  /api/auth/*  Better Auth    │
│  Role dashboards             │  proxy   │  /api/v1/*    Business API   │
│  Public guides & search      │          │  Helmet + CORS + rate limit  │
│  Tailwind semantic tokens    │          │  Zod validation + RBAC       │
└──────────────┬───────────────┘          └──────────────┬───────────────┘
               │                                         │
               │  HTTP / JSON                            │  MongoDB driver
               └─────────────────────────────────────────┘
                                         │
                              ┌──────────▼──────────┐
                              │  MongoDB Atlas /     │
                              │  Local MongoDB       │
                              └──────────────────────┘
```

- `next.config.ts` rewrites `/api/:path*` to the backend origin so Better Auth session cookies remain first-party.
- Canonical auth routes are `/log-in` and `/registration`; `/login` and `/register` redirect to them for compatibility.
- Backend business endpoints live under `/api/v1/*`; auth endpoints live under `/api/auth/*`.
- The backend exports an Express app suitable for local Node serving and Vercel serverless runtime; `/health/live` and `/health/ready` provide dependency-aware probes.
- The frontend API base URL is `NEXT_PUBLIC_API_BASE_URL` (backend origin, not `/api/v1`).

---

## Project Structure

### Frontend (`Pulse_Aid`)

```text
pulse-aid/
├── Docs/                       # Product, architecture, UX and workflow guides
├── Figma/                      # Design reference assets
├── public/                     # Static assets
├── src/
│   ├── app/
│   │   ├── (auth)/             # /log-in, /registration
│   │   ├── (home)/             # Public pages: home, requests, search, live availability,
│   │   │                       # funding, reviews, unaccess, unauthorized
│   │   ├── (secret)/           # Protected user info routes
│   │   ├── (service)/          # /safety-guide, /blood-compatibility, /privacy-verification
│   │   ├── dashboard/          # /dashboard/admin, /dashboard/volunteers, /dashboard/donors
│   │   └── layout.tsx          # Fonts, theme boot script, toaster, chatbot mount
│   ├── components/
│   │   ├── Authentication/     # Auth shell, login/registration/sign-out
│   │   ├── Dashboards/         # Shared dashboard UI, sidebar, role views
│   │   ├── Home-Page/          # Public home sections
│   │   ├── Service/            # Compatibility checker and guide components
│   │   ├── shared/             # Navbar, Footer, Profile, PersonalDetailsCard, etc.
│   │   └── ui/                 # shadcn/Base UI primitives (dialog, sheet, etc.)
│   ├── features/               # Chatbot, funding providers, reviews, auth uploads
│   ├── hooks/                  # useApiQuery and shared hooks
│   ├── lib/
│   │   ├── api/                # Typed dashboard/public/funding API clients
│   │   ├── auth/               # Better Auth client configuration
│   │   ├── constants/          # Blood groups, districts, upazilas, roles, announcements
│   │   ├── types/              # Shared frontend DTOs
│   │   └── validation/         # Zod form schemas
│   ├── styles/globals.css      # Light/dark design tokens, glow-card, buttons
│   └── types/
├── next.config.ts              # API proxy rewrites + auth redirects
└── package.json
```

### Backend (`Pulse_Aid_Server`)

```text
pulse-aid-server/
├── src/
│   ├── app.ts                  # Express app, security middleware, auth/webhook mounts
│   ├── server.ts               # Local listener + shutdown lifecycle
│   ├── config/                 # Auth, env validation, trusted origins
│   ├── db/                     # MongoDB client, collections, indexes, bootstrap
│   ├── lib/                    # Errors, response helpers, audit log, pagination, validation
│   ├── middleware/             # Authenticate, rate limits, error handler
│   ├── modules/
│   │   ├── admin/              # User management, audit logs, payment admin views
│   │   ├── analytics/          # Dashboard metrics
│   │   ├── announcements/      # Important notices
│   │   ├── availability/       # Live donor availability posts
│   │   ├── blood-camps/        # Camps and interest toggles
│   │   ├── chatbot/            # Gemini-backed assistant endpoint
│   │   ├── contact-messages/   # Home contact form inbox
│   │   ├── donations/          # Accepted donation commitments
│   │   ├── donors/             # Donor search/profile data
│   │   ├── fundings/           # Funding campaign records
│   │   ├── messages/           # Role-scoped threads and replies
│   │   ├── payments/           # SSLCommerz/Stripe providers and webhooks
│   │   ├── reports/            # Moderation reports
│   │   ├── requests/           # Blood donation requests
│   │   ├── reviews/            # Public reviews, likes, moderation
│   │   ├── uploads/            # ImageBB avatar uploads
│   │   └── users/              # Profiles and personal details
│   └── routes/index.ts         # /api/v1 route registry
├── tests/                      # Vitest/Supertest folders (currently scaffolded; add suites)
└── package.json
```

---

## Routes & Page Map

### Public pages

| Route | Purpose |
|---|---|
| `/` | Home: hero, quick search, urgent requests, availability preview, compatibility, reviews, contact form |
| `/donation-requests` | Public blood request directory with filters |
| `/donation-requests/[id]` | Request detail with donor acceptance flow |
| `/live-availability` | Public active donor availability directory |
| `/live-availability/[id]` | Availability post detail |
| `/search-donors` | Consent-aware donor search |
| `/funding` | Support funding and hosted payment options |
| `/reviews` | Approved community reviews, latest 20 per page |
| `/safety-guide` | Coordination services, compatibility picker, donor safety rules |
| `/blood-compatibility` | Interactive checker + complete 8-group compatibility matrix |
| `/privacy-verification` | Verification, privacy, and zero-brokerage policies |
| `/unaccess` | Access-restricted notice |
| `/unauthorized` | Unauthorized access notice |

### Auth pages

| Route | Purpose |
|---|---|
| `/log-in` | Sign in with email/password (`/login` redirects here) |
| `/registration` | Create donor account (`/register` redirects here) |

### Role dashboards

| Portal | Routes |
|---|---|
| **Donor** | `/dashboard/donors`, `/my-donation-requests`, `/create-donation-request`, `/my-donations`, `/blood-camps`, `/important-announcements`, `/messages`, `/reports`, `/profile` |
| **Volunteer** | `/dashboard/volunteers`, `/all-blood-donation-requests`, `/live-posts`, `/blood-camp-announcements`, `/important-announcements`, `/messages`, `/reports`, `/reviews`, `/profile` |
| **Admin** | `/dashboard/admin`, `/all-users`, `/all-blood-donation-requests`, `/live-posts`, `/messages`, `/reports`, `/profile` |

Routes in the dashboard table are shown relative to the portal root and are nested under `/dashboard/{role}` (for example, `/dashboard/donors/my-donations`). Every dashboard route is protected by server-side session and role checks.

### Admin-only helper routes

| Route | Purpose |
|---|---|
| `/userinfo` | Redirects active admins to `/dashboard/admin/all-users`; guests go to `/unauthorized`, non-admins to `/unaccess` |
| `/userinfo/[id]` | Read-only admin view of a user account and donor profile |

---

## API Surface

All business endpoints are mounted under `/api/v1`; Better Auth endpoints live under `/api/auth/*`. Browser clients call the frontend origin (`/api/*`), which Next.js rewrites to the backend origin.

| Base path | Access | Purpose / key operations |
|---|---|---|
| `/api/auth/*` | Public / session | Better Auth email/password sign-up, sign-in, sign-out, `get-session` |
| `/api/v1/users` | Signed-in | Read/update own profile (`/me`, `/me/profile`) |
| `/api/v1/uploads` | Mixed | `POST /avatar` (signed-in, ≤ 2 MB); `POST /funding-image` (public, ≤ 512 KB, rate-limited) |
| `/api/v1/requests` | Mixed | Public pending list/detail; donor create/update/delete pending request; donor accept (`POST /:id/accept`); volunteer status workflow (`PATCH /:id/status`) |
| `/api/v1/donations` | Donor | Own accepted commitments (`/mine`, `/my`), cancel/release (`PATCH /:id/cancel`, `/:id/status`) |
| `/api/v1/donors/search` | Public | Consenting active donor search by blood group, district, upazila, and compatibility |
| `/api/v1/availability` | Mixed | Public active/consented feed + detail; donor `/my` list and CRUD |
| `/api/v1/blood-camps` | Mixed | Public published camps; donor interest toggle (`POST`/`DELETE /:id/interest`); volunteer `/mine` CRUD |
| `/api/v1/announcements` | Mixed | Public donor feed; volunteer `/mine` list and CRUD |
| `/api/v1/messages` | Signed-in | Participant-scoped threads, messages, read state; volunteers/admins can close threads; participants can delete own messages/threads |
| `/api/v1/reports` | Mixed | Signed-in submit + own history; volunteer/admin queue and review actions |
| `/api/v1/contact-messages` | Mixed | Public contact form submission; volunteers/admins list, mark reviewed, or delete |
| `/api/v1/reviews` | Mixed | Public approved list/submit/like; volunteer/admin moderation queue and status update |
| `/api/v1/payments` | Mixed | Public checkout (`POST /checkout`); SSLCommerz callbacks (`/sslcommerz/*`); Stripe success/cancel/webhook (`/stripe/*`) |
| `/api/v1/fundings` | Mixed | Public verified ledger (`GET /recent`); signed-in own history (`GET /my`) |
| `/api/v1/analytics` | Staff | Volunteer and admin dashboard aggregates (`/volunteer`, `/admin`) |
| `/api/v1/admin` | Admin | Users list/detail, role/status changes, request oversight, camp/announcement/review status moderation, threads, payments, audit logs |
| `/api/v1/chatbot/messages` | Public | Bilingual assistant turn (rate-limited; returns 503 when backend chatbot config is incomplete) |
| `/health/live` | Public | Liveness probe (no database dependency) |
| `/health/ready` | Public | Readiness probe (reports MongoDB connection state) |

**Payment rules enforced server-side:** funding amount is `100`–`1,000,000` BDT; gateway is `sslcommerz` (default) or `stripe`; guest checkout requires name + email and only accepts ImageBB-hosted photo URLs; signed-in checkout uses the account profile. Successful payments create one verified `fundings` ledger row per transaction, with duplicate callbacks handled idempotently.

---

## Data Model & Status Workflows

MongoDB collections are defined centrally in `pulse-aid-server/src/db/collections.ts`; indexes are created on startup by `src/db/indexes.ts`.

| Domain | Collection | Stored statuses / key rules |
|---|---|---|
| Auth users & profiles | Better Auth user collection + `User_Profile` | `role`: `donors`, `volunteers`, `admin`; `status`: `active`, `blocked`; donor search consent defaults to `false` |
| Donation requests | `Donations_Request` | `pending` → `inprogress` (API exposes `in_progress`) → `done` / `canceled`; owner edits/deletes only while `pending` |
| Donation commitments | `Donations` | `inprogress` → `done` / `canceled`; one commitment per donor per request (unique index) |
| Live availability | `Donor_Availability` | `active` / `paused`; public feed shows only active posts with `consentToShowContact: true` from active accounts |
| Blood camps | `Blood_Camps`, `Camp_Interests` | `draft`, `published`, `completed`, `canceled`; one interest per donor per camp |
| Announcements | `Announcements` | `draft`, `published`, `archived`; public feed shows published, unexpired notices for audience `all` or `donor` |
| Messaging | `Message_Threads`, `Message` | Threads `open` / `closed`; participants only |
| Public inquiries | `contactMessages` | `new` / `reviewed`; soft-delete metadata retained |
| Community reviews | `reviews` | `pending` / `approved` / `rejected`; public reads only `approved`; likes stored in `likedBy` (signed-in user or browser visitor id) |
| Moderation reports | `Reports` | `submitted`, `under_review`, `escalated`, `resolved`, `dismissed`; volunteers verify/escalate/dismiss within assignment scope, admins resolve/dismiss |
| Payments | `paymentTransactions` | `initiated`, `pending`, `successful`, `failed`, `canceled`, `refunded`; no card data or raw provider payloads stored |
| Verified funding ledger | `fundings` | `successful` / `refunded`; one row per payment transaction (unique index) |
| Audit trail | `auditLogs` | Append-only records: actor, action, target type/id, metadata, request id |

### Rate limits & input caps

| Endpoint / action | Limit |
|---|---|
| Public contact message submission | 5 requests / 10 minutes / IP |
| Public review submission | 5 requests / 10 minutes / IP |
| Review like toggle | 60 requests / 10 minutes / IP |
| Funding checkout | 30 requests / 10 minutes / IP |
| Funding image upload | 10 requests / 10 minutes / IP |
| Chatbot message | Configurable via `CHATBOT_RATE_LIMIT_WINDOW_MS` / `CHATBOT_RATE_LIMIT_MAX` (defaults: 10 / 60 seconds) |
| Avatar upload | JPG/PNG/WebP, ≤ 2 MB |
| Funding image upload | JPG/PNG/WebP, ≤ 512 KB |
| Chatbot input | Default max 2,000 characters; bounded history and output tokens |

---

## Getting Started

### Prerequisites

- **Node.js 22+** (required by backend `engines`)
- **npm**
- **MongoDB** (MongoDB Atlas cluster or local MongoDB instance)
- Optional integrations depending on the features you enable:
  - ImageBB API key for avatar uploads
  - SSLCommerz and/or Stripe credentials for funding
  - Google Gemini API key for the chatbot

### 1. Clone both repositories

```bash
git clone https://github.com/Forhad-Shorif/Pulse_Aid.git
git clone https://github.com/Forhad-Shorif/Pulse_Aid_Server.git
```

### 2. Configure the backend

```bash
cd Pulse_Aid_Server
npm install
cp .env.example .env
```

Fill `.env` with your local MongoDB URI, Better Auth secret/URL, and optional provider keys. Then start the API:

```bash
npm run dev
```

The backend runs on `http://localhost:8000` by default. Verify it with `http://localhost:8000/health/live` and `http://localhost:8000/health/ready`.

### 3. Configure the frontend

```bash
cd ../Pulse_Aid
npm install
cp .env.example .env.local
```

Set `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` and `NEXT_PUBLIC_APP_BASE_URL=http://localhost:3000`. Then start Next.js:

```bash
npm run dev
```

Open `http://localhost:3000`.

> **Security note:** never commit `.env`, `.env.local`, or provider secrets. Keep all secrets on the backend; frontend variables must be public `NEXT_PUBLIC_*` values only.

---

## Environment Variables

### Frontend — `.env.example`

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Yes (production build) | Backend origin (e.g. `http://localhost:8000`); used by Next.js `/api/*` rewrites and server-side guards. Local dev falls back to `http://localhost:8000`; production builds fail fast if missing. |
| `NEXT_PUBLIC_APP_BASE_URL` | Yes | Public frontend origin (e.g. `http://localhost:3000`). |
| `NEXT_PUBLIC_CHATBOT_ENABLED` | No | Set to `true` to reveal the AI assistant drawer; requires the backend chatbot endpoint/provider to be configured. |

### Backend — `.env.example`

| Group | Variables |
|---|---|
| Runtime | `NODE_ENV`, `PORT`, `LOG_LEVEL` |
| URLs | `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_APP_BASE_URL` |
| Database | `MONGODB_CONNECTION_STRING` |
| Auth | `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_TRUSTED_ORIGINS`, `JWT_ISSUER`, `JWT_AUDIENCE` |
| Uploads | `NEXT_PUBLIC_IMGBB_API_KEY` (read server-side only, never sent to browser) |
| Payments (SSLCommerz) | `PAYMENT_PROVIDER`, `PAYMENT_STORE_ID`, `PAYMENT_STORE_PASSWORD`, `PAYMENT_SUCCESS_URL`, `PAYMENT_FAIL_URL`, `PAYMENT_CANCEL_URL`, `PAYMENT_IPN_URL`, `PAYMENT_IS_LIVE` |
| Payments (Stripe) | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| Chatbot (Gemini) | `CHATBOT_ENABLED`, `CHATBOT_PROVIDER`, `CHATBOT_API_KEY`, `CHATBOT_MODEL`, `CHATBOT_API_BASE_URL`, `CHATBOT_TIMEOUT_MS`, `CHATBOT_MAX_OUTPUT_TOKENS`, `CHATBOT_MAX_INPUT_CHARS`, `CHATBOT_RATE_LIMIT_WINDOW_MS`, `CHATBOT_RATE_LIMIT_MAX` |

> All values stay empty in `.env.example`; copy it to `.env` (backend) or `.env.local` (frontend) and fill locally/deployment-side.

---

## Available Scripts

### Frontend

| Script | Command | Purpose |
|---|---|---|
| `dev` | `npm run dev` | Start Next.js development server on port 3000 by default |
| `build` | `npm run build` | Production build |
| `start` | `npm run start` | Serve production build |
| `lint` | `npm run lint` | Run ESLint |
| Type check | `npx tsc --noEmit` | TypeScript strict check |

### Backend

| Script | Command | Purpose |
|---|---|---|
| `dev` | `npm run dev` | Start API with `tsx watch` |
| `build` | `npm run build` | Compile TypeScript to `dist/` |
| `start` | `npm run start` | Run compiled server |
| `typecheck` | `npm run typecheck` | TypeScript check without emit |
| `lint` | `npm run lint` | ESLint |
| `format` | `npm run format` | Prettier write |
| `test` | `npm run test` | Run Vitest suite (`tests/` folders are scaffolded placeholders — add suites before relying on this gate) |
| `test:coverage` | `npm run test:coverage` | Run Vitest with coverage |

### Backend environment defaults & production requirements

| Variable | Required / default |
|---|---|
| `MONGODB_CONNECTION_STRING` | Required; database name is read from the URI path, otherwise defaults to `Pulse_Aid` |
| `BETTER_AUTH_SECRET` | Required in production; never use a throwaway secret |
| `BETTER_AUTH_URL` | Defaults to `http://localhost:8000` |
| `NEXT_PUBLIC_APP_BASE_URL` | Defaults to `http://localhost:3000`; merged with `BETTER_AUTH_TRUSTED_ORIGINS` for CORS and trusted origins |
| `PORT` | Defaults to `8000` |
| `PAYMENT_PROVIDER` | Defaults to `sslcommerz`; payment keys are optional — missing keys disable checkout at request time instead of crashing startup |
| `CHATBOT_ENABLED` | Defaults to `false`; requires `CHATBOT_PROVIDER=google`, `CHATBOT_API_KEY`, and `CHATBOT_MODEL` |
| Chatbot tuning defaults | `CHATBOT_TIMEOUT_MS=45000`, `CHATBOT_MAX_OUTPUT_TOKENS=512`, `CHATBOT_MAX_INPUT_CHARS=2000` |

Frontend production builds also require `NEXT_PUBLIC_API_BASE_URL`; local dev falls back to `http://localhost:8000`.

---

## Design System

### Typography

| Role | Font | Used for |
|---|---|---|
| Display & headings | **Mulish** (`--font-heading`) | Page titles, hero headlines, card headings |
| Body & controls | **Instrument Sans** (`--font-sans`) | Forms, navigation, body copy, messages |
| Data & metadata | **Spline Sans Mono** (`--font-mono`) | Blood group pills, dates, IDs, timestamps |

### Light palette

| Token | Value | Usage |
|---|---|---|
| `--background` | `#FFF8F7` | Page canvas |
| `--foreground` | `#271816` | Primary text |
| `--primary` | `#93000B` | Clinical crimson CTAs and active states |
| `--surface-lowest` | `#FFFFFF` | Cards, dialogs, elevated surfaces |
| `--surface-low` | `#FFF0EE` | Subtle panels, table headers, hover surfaces |
| `--surface-container` | `#FFE9E6` | Icon badges, pills, secondary containers |
| `--outline-variant` | `#E4BEB9` | Hairline borders |
| `--success` | `#15803D` | Completed/available states |
| `--warning` | `#B45309` | Paused/pending emphasis |
| `--info` | `#0369A1` | Informational metadata |
| `--danger` | `#BA1A1A` | Errors, destructive actions |

### Dark palette (plum-noir)

| Token | Value |
|---|---|
| `--background` | `#1C1524` |
| `--foreground` | `#F8EFF5` |
| `--primary` | `#FF9A8D` (with `#36060F` foreground) |
| `--surface-lowest` | `#241B2E` |
| `--surface-low` | `#2C2237` |
| `--surface-container` | `#352942` |
| `--outline-variant` | `#4F3C60` |
| `--success` | `#7FE0B0` |
| `--warning` | `#FFC773` |
| `--info` | `#7CC7FF` |
| `--danger` | `#FF9A90` |

Dark mode uses an ambient plum/rose radial canvas glow and subtle surface gradients on cards and dark panels. Theme switching persists via `localStorage` (`theme`) and applies before hydration to avoid flash.

### UI patterns

- **Cards:** `rounded-xl`/`rounded-2xl` with `1px` semantic borders, subtle dark gradients, compact mobile padding.
- **Buttons:** `pulse-btn` gradient primary action; bordered secondary actions; destructive actions use semantic danger tokens.
- **Dialogs:** shadcn/Base UI dialogs with shared `ConfirmDialog` for destructive confirmations and centered sign-out confirmation.
- **Responsive:** desktop sidebar at `xl` and slide-over mobile navigation; mobile dashboards use compact spacing, 2-column detail grids where appropriate, and card lists in place of wide tables.
- **Accessibility:** skip-to-main-content link, semantic landmarks, visible focus rings, labeled controls, and keyboard-friendly dialogs.

---

## Security & Privacy

- **Authentication:** Better Auth manages credentials, sessions, and password hashing (minimum password length 8); the frontend only consumes the session client. Server guards fail closed when the backend session check fails.
- **Authorization:** roles and status are server-owned fields; dashboard guards are UX-only and every API route enforces access server-side. `requireRole()` rejects blocked accounts even on routes open to any signed-in user.
- **Ownership checks:** user-owned update/delete actions verify ownership on the server; admin moderation endpoints remain separate.
- **Cookies:** production cookies are `Secure` + `SameSite=None` for cross-origin Vercel frontend/backend deployments; local uses `SameSite=Lax`.
- **Privacy:** registered donor search returns only active, consenting profiles and never exposes phone/email; live availability contact details require explicit `consentToShowContact`; profile personal details remain private. Public funding rows expose a safe donor name/image snapshot only, never contact details.
- **Input validation:** Zod validation on forms and backend modules; image uploads validate MIME type, file signature, non-empty body, and byte cap before reaching ImageBB.
- **Abuse protection:** Helmet headers, CORS trusted-origin allowlist, per-IP rate limits for public writes/checkout/chatbot, and bounded chatbot history/input/output.
- **Payment safety:** hosted checkout providers (SSLCommerz/Stripe) with server-side verification; amount/currency checked against the stored transaction; Stripe webhook signature validation; idempotent funding-ledger writes; no card data or raw provider payloads stored.
- **Secrets:** provider keys and database credentials live only in backend env; frontend exposes only `NEXT_PUBLIC_*` configuration.
- **Error handling:** consistent API error envelopes; no stack traces or provider internals exposed to clients; Pino structured logs on the server.

---

## Quality Checks & Verification

Run these before opening a pull request or deploying:

```bash
# Frontend
cd Pulse_Aid
npx tsc --noEmit
npm run lint
npm run build

# Backend
cd ../Pulse_Aid_Server
npm run typecheck
npm run lint
npm run test
npm run build
```

Manual smoke checks recommended:

- Public pages load in light and dark mode at mobile (`~400px`), tablet, and desktop widths without horizontal overflow.
- Auth flow: register (creates donor) → login → donor dashboard → logout confirmation; admin promotes role → login → volunteer/admin dashboard access.
- Donor: create/edit/delete pending request, accept donation, cancel commitment, availability consent toggle, message volunteer, submit report.
- Volunteer: update request status, publish camp/notice, moderate review, handle public message, verify/escalate/dismiss report.
- Admin: change user role, block/unblock user, manage request, resolve/dismiss report, open thread.
- Funding: hosted checkout redirect and success/fail/cancel handling in sandbox mode.
- Service pages: `/safety-guide`, `/blood-compatibility`, `/privacy-verification` on mobile; compatibility chips and matrix cards interactive.

---

## Contributing

1. Create a focused branch from `main`.
2. Keep changes scoped; follow existing folder structure, naming, and semantic tokens.
3. Do not commit `.env` files or secrets.
4. Update docs when changing API contracts, environment keys, or workflows.
5. Run type checks, lint, and relevant smoke checks before pushing.
6. Open a pull request with a concise summary, screenshots for UI changes, and test notes.

---

## Repository Links

- **Frontend:** [github.com/Forhad-Shorif/Pulse_Aid](https://github.com/Forhad-Shorif/Pulse_Aid)
- **Backend:** [github.com/Forhad-Shorif/Pulse_Aid_Server](https://github.com/Forhad-Shorif/Pulse_Aid_Server)
- **Design & architecture docs:** available in `Docs/` (frontend) and `Docs/` (backend).

---

<div align="center">

**PulseAid** — connecting voluntary donors with patients and hospitals across Bangladesh, one verified request at a time.

</div>
