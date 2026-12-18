# 01 — Frontend Setup ও Project Foundation

## 1. লক্ষ্য ও স্থির Stack

PulseAid frontend হবে আলাদা repository: `pulsaid-client`।

| Layer | নির্ধারিত পছন্দ | দায়িত্ব |
|---|---|---|
| Framework | Next.js App Router | Routing, rendering, layouts |
| Language | TypeScript strict | Type safety |
| Styling | Tailwind CSS | Responsive design tokens |
| Components | shadcn/ui + Radix | Accessible primitives |
| Icons | Lucide React | Consistent iconography |
| Forms | React Hook Form + Zod | Form state + validation |
| Server state | TanStack Query | Client-side API cache/mutations |
| Auth client | Better Auth React client | Backend-hosted auth |
| Charts | Recharts | Dashboard charts |
| Motion | Framer Motion, সীমিত | Small purposeful transitions |
| Testing | Vitest + Testing Library + Playwright | Unit, component, E2E |
| Package manager | npm | Reproducible install |

**ব্যবহার হবে না:** দ্বিতীয় Better Auth server, Next.js business API proxy layer, Mongoose, Redux (প্রয়োজন নেই), অকারণ global state, duplicate UI library।

## 2. Repository setup

```bash
npx create-next-app@latest pulsaid-client
cd pulsaid-client
```

Create Next App-এ TypeScript, ESLint, Tailwind, App Router, `src/` directory এবং import alias `@/*` নির্বাচন করবে। npm ব্যবহার করবে।

## 3. Core dependencies

```bash
npm install better-auth @tanstack/react-query
npm install react-hook-form zod @hookform/resolvers
npm install lucide-react recharts date-fns sonner framer-motion
npm install -D vitest @testing-library/react @testing-library/jest-dom
npm install -D @testing-library/user-event playwright
```

shadcn/ui প্রয়োজন অনুযায়ী component-by-component add করবে; সব component একসঙ্গে install নয়। Framer Motion কেবল বাস্তব UX benefit থাকলে যোগ করবে।

## 4. Simple implementation rule

- Approved packages ছাড়া নতুন UI/form/state library যোগ নয়।
- shadcn/ui component প্রয়োজনমতো add করবে; default style রেখে নয়, PulseAid design tokens দিয়ে customize করবে।
- RHF + Zod সব data-entry form-এর standard; ছোট one-field interaction-এ অকারণে form abstraction নয়।
- TanStack Query শুধু server data/mutation-এর জন্য; একই API data আবার `useState`-এ copy নয়।
- Framer Motion কেবল Stitch-এ থাকা প্রয়োজনীয় transition-এ; animation না থাকলেও feature সম্পূর্ণ হতে হবে।

## 5. Environment contract

`.env.example`-এ key থাকবে, কোনো value নয়।

```dotenv
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_API_BASE_URL=
```

- Mongo URI, Better Auth secret, ImageBB API key, payment secret বা server credential frontend-এ থাকবে না।
- `NEXT_PUBLIC_` variable browser bundle-এ প্রকাশিত হয়—এখানে শুধু public URL।
- `NEXT_PUBLIC_API_BASE_URL` হবে backend origin, যেমন `/api/v1` নয়; API client নিজে `/api/v1` prefix যোগ করবে।
- `.env.local` Git-এ commit হবে না।

## 6. Scripts

| Script | কাজ |
|---|---|
| `dev` | Local development |
| `build` | Production build |
| `start` | Production server |
| `lint` | ESLint |
| `typecheck` | `tsc --noEmit` |
| `test` | Vitest |
| `test:e2e` | Playwright |

## 7. Setup completion gate

- [ ] `npm ci`, lint, typecheck, build সফল।
- [ ] App Router ও `src/` structure আছে।
- [ ] Tailwind + shadcn/ui base configure।
- [ ] API base URL এক জায়গায় configure।
- [ ] Auth client backend URL-এ point করে।
- [ ] Secret frontend env-এ নেই।
- [ ] Responsive viewport-এ root layout overflow করে না।

**পরের ফাইল:** `02-FRONTEND-ARCHITECTURE.md`।
