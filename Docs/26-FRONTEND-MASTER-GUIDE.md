# 26 — Frontend Master Guide: File Map, Dependency ও Implementation Order

**এই ফাইলই Frontend implementation-এর একমাত্র master index।** প্রতিটি feature-এর বিস্তারিত নির্দিষ্ট numbered file-এ। একই schema/permission অন্য ফাইলে duplicate করবে না।

## 1. ২৬টি ফাইলের map

| No. | File | একমাত্র দায়িত্ব | কখন পড়বে |
|---:|---|---|---|
| 01 | `01-FRONTEND-SETUP.md` | Stack, packages, env, scripts | শুরুতে |
| 02 | `02-FRONTEND-ARCHITECTURE.md` | Folder/file, rendering, data flow | Setup-এর পর |
| 03 | `03-DESIGN-SYSTEM-AND-STITCH-MAPPING.md` | Brand tokens, component rules, 42-screen map | UI শুরুতে |
| 04 | `04-ROUTING-AND-PAGE-MAP.md` | URL, role access, navigation | Route বানানোর আগে |
| 05 | `05-AUTHENTICATION-AND-SESSION.md` | Better Auth client, session, protected layout | Auth কাজের আগে |
| 06 | `06-API-CLIENT-AND-DATA-FLOW.md` | API wrapper, DTO, Query cache | Feature API-র আগে |
| 07 | `07-SHARED-LAYOUT-AND-NAVIGATION.md` | Navbar, footer, dashboard shell | Shared UI |
| 08 | `08-PUBLIC-HOME-PAGE.md` | Home page sections/data | Public pages |
| 09 | `09-PUBLIC-DONOR-SEARCH.md` | Search + availability results | Search feature |
| 10 | `10-PUBLIC-DONATION-REQUESTS.md` | Request list/detail/accept UX | Request public flow |
| 11 | `11-AUTH-PAGES-AND-REGISTRATION.md` | Login/register forms | Auth UI |
| 12 | `12-PROFILE-AND-PERSONAL-DETAILS.md` | Profile, personal details, avatar | Profile |
| 13 | `13-DONOR-DASHBOARD-OVERVIEW.md` | Donor dashboard home | Donor dashboard |
| 14 | `14-DONOR-REQUESTS-CREATE-EDIT.md` | Donor requests CRUD | Request owner flow |
| 15 | `15-DONATIONS-AND-AVAILABILITY.md` | My donations + availability | Donor history |
| 16 | `16-CAMPS-AND-ANNOUNCEMENTS.md` | Camps/notices | Shared content |
| 17 | `17-MESSAGES-AND-REPORTS.md` | Thread/report workflows | Communication |
| 18 | `18-ADMIN-DASHBOARD-AND-USERS.md` | Admin analytics/user actions | Admin |
| 19 | `19-ADMIN-REQUESTS-MESSAGES-REPORTS.md` | Admin request/report/message | Admin moderation |
| 20 | `20-VOLUNTEER-DASHBOARD-AND-REQUESTS.md` | Volunteer analytics/request queue | Volunteer |
| 21 | `21-VOLUNTEER-CAMPS-NOTICES-MESSAGES-REPORTS.md` | Volunteer content/verification | Volunteer |
| 22 | `22-FUNDING-AND-PAYMENT-UI.md` | Funding/payment lifecycle UI | Payment |
| 23 | `23-GUIDES-CONTACT-REVIEWS-CHATBOT.md` | Static guides, contact/reviews, approved chatbot UI | Public support |
| 24 | `24-FORMS-RESPONSIVE-ACCESSIBILITY-AND-STATES.md` | Shared form/UX/accessibility | Throughout |
| 25 | `25-TESTING-DEPLOYMENT-AND-QUALITY-GATES.md` | Test/release/deploy | Before release |
| 26 | `26-FRONTEND-MASTER-GUIDE.md` | Source-of-truth, order, completion gates | Every phase |

## 2. Source of truth

| বিষয় | Authoritative file |
|---|---|
| Stack/env/scripts | 01 |
| Folder, rendering, architecture | 02 |
| Colors/fonts/visual rules | 03 |
| Routes/access map | 04 |
| Auth/session | 05 |
| API contract/query cache | 06 |
| Shared nav/layout | 07 |
| Public page detail | 08–12, 23 |
| Donor workflows | 13–15 |
| Shared communication/content | 16–17 |
| Admin | 18–19 |
| Volunteer | 20–21 |
| Payment | 22 |
| Form/accessibility | 24 |
| Test/deploy | 25 |
| Work order | 26 |

Backend schema, role, status transition ও endpoint-এর source of truth backend docs; frontend docs backend contract override করবে না।

## 3. Implementation order — dependency first

| Step | কাজ | পড়বে | Complete gate |
|---:|---|---|---|
| 01 | Repo, Next, TS, Tailwind, shadcn base | 01 | install/build/typecheck |
| 02 | Root layout, fonts, semantic tokens | 03, 07 | Stitch visual baseline |
| 03 | API client + error mapping + Query provider | 06 | mocked API contract tests |
| 04 | Better Auth client/session restore | 05 | login/logout/reload |
| 05 | Public/dashboard layouts + responsive nav | 04, 07 | role nav + mobile drawer |
| 06 | Public home + guides + footer | 08, 23 | responsive public pages |
| 07 | Locations + registration/login + profile | 05, 11, 12 | donor signup/profile flow |
| 08 | Donor search + availability | 09, 15 | no auto-search; consent fields |
| 09 | Public request list/detail + accept | 10 | conflict/permission states |
| 10 | Donor dashboard + request CRUD + donations | 13–15 | owner scope/status actions |
| 11 | Camps + notices | 16 | volunteer publish, donor read |
| 12 | Messages + reports | 17 | participant/assignment access |
| 13 | Admin dashboard + users + moderation | 18–19 | role action guards/UI |
| 14 | Volunteer dashboard + queue/content | 20–21 | status-only workflow |
| 15 | Funding/payment | 22 | verified payment status only |
| 16 | Contact/reviews + final guide details | 23 | rate-limit/error states |
| 17 | Chatbot UI + real API integration | 23 + backend chatbot docs 01–09 | bilingual, safe response, session history, error states |
| 18 | Responsive/a11y/test/deploy | 24–25 | all release gates |

## 4. Feature-level dependency

```mermaid
flowchart TD
  A[Setup + Design Tokens] --> B[API Client]
  B --> C[Better Auth Session]
  C --> D[Layouts + Role Navigation]
  D --> E[Profile + Locations]
  E --> F[Donor Search + Requests]
  F --> G[Donor Dashboard + Donations]
  G --> H[Camps + Notices + Messages + Reports]
  H --> I[Admin + Volunteer Dashboards]
  I --> J[Funding + Payment]
  J --> K[AI Chatbot]
  K --> L[QA + Deployment]
```

## 5. Chatbot integration gate

Chatbot UI can be built after design tokens/shared API client. Real integration waits for backend `01–09-CHATBOT-*.md` contract, provider approval and safety review. Session transcript stays in browser sessionStorage; do not add cloud history or new route.

## 6. Parallel work rule

UI components, static guide content ও design tokens parallel করা যায়। Auth/API client ready না হলে protected feature-এর final integration শুরু করবে না। Backend endpoint/schema change হলে আগে backend authoritative doc update, তারপর frontend API adapter update।

## 7. Do not over-engineer

- No monorepo; repositories separate।
- No duplicate auth server।
- No frontend API proxy unless a concrete deployment/security need appears and separately approved।
- No Redux, WebSocket, Redis, queue, offline sync by default।
- No extra role or unapproved route।
- Stitch-এ নেই এমন page invent নয়।
- Chatbot UI approved by Stitch; implement after backend provider, safety and API contracts are ready. No fake static replies.

## 8. Approved UI packages & coding standard

- shadcn/ui + Tailwind: all page components, dialogs, forms, tables and chatbot UI; match Stitch, customize tokens.
- React Hook Form + Zod: forms and validation.
- TanStack Query: server data and mutations only.
- Recharts: dashboard charts; Sonner: toast; Lucide: icons; Framer Motion: only required Stitch transitions.
- Keep state local and minimal. No Redux/Zustand/global chatbot store, duplicate query state, unnecessary custom hooks, factories, repositories or extra abstraction.
- A new file/function is justified only when it has a clear responsibility or removes repeated code.

## 9. Final handoff checklist

- [ ] 3 roles: admin, volunteer, donor।
- [ ] All 42 Stitch HTML screens mapped to route/component, including the AI chatbot drawer and expanded chat screen.
- [ ] Dashboard same route shared only where specified; role actions distinct.
- [ ] Backend API contract matched exactly.
- [ ] Auth survives reload; private cache cleared on logout.
- [ ] Donor search requires submit and respects consent.
- [ ] Payment success only after backend verification.
- [ ] Mobile/tablet/desktop QA passed.
- [ ] Client commits ≥20 meaningful; server commits ≥12 meaningful.
- [ ] README, live URL, repository links and submission details ready.

**এই Master Guide অনুযায়ী কাজ করলে dependency order ভাঙবে না।**
