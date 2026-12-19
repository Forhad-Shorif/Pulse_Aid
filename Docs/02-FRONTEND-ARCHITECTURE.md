# 02 — Frontend Architecture, Data Flow ও Folder/File Structure

## 1. Architecture rule

Frontend শুধু UI, navigation, form state এবং API orchestration করবে। Business rules, authorization, ownership, payment verification ও database query backend-এর দায়িত্ব।

```mermaid
flowchart TD
  U[Browser] --> N[Next.js App Router]
  N --> P[Public / Dashboard UI]
  P --> H[Feature Hooks]
  H --> Q[TanStack Query]
  Q --> A[Typed API Client]
  A -->|Better Auth session / Bearer JWT| E[Express API]
  E --> M[MongoDB]
  E --> B[Better Auth]
```

- Next.js-এ দ্বিতীয় auth server বা business API route handler বানাবে না।
- Protected API request backend-এ যাবে; browser থেকে সরাসরি MongoDB কখনো নয়।
- Public page যতটা সম্ভব Server Component; interactive feature-এ Client Component।
- Dashboard data backend DTO থেকে আসবে; client নিজে dashboard total হিসাব করবে না।

## 2. Folder → file structure

```text
src/
├── app/
│   ├── (auth)/
│   │   ├── log-in/page.tsx
│   │   ├── registration/page.tsx
│   │   └── layout.tsx
│   ├── (home)/
│   │   ├── donation-requests/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── search-donors/page.tsx
│   │   ├── live-availability/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── funding/page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── (secret)/
│   │   └── layout.tsx
│   ├── (service)/
│   │   ├── services/
│   │   │   ├── safety-guide/page.tsx
│   │   │   ├── blood-compatibility/page.tsx
│   │   │   └── privacy-verification/page.tsx
│   │   └── layout.tsx
│   ├── components/
│   │   └── Dashboard-SideBar.tsx
│   ├── dashboard/
│   │   ├── admin/
│   │   │   ├── page.tsx
│   │   │   ├── all-users/page.tsx
│   │   │   ├── all-blood-donation-requests/page.tsx
│   │   │   ├── messages/page.tsx
│   │   │   ├── reports/page.tsx
│   │   │   ├── profile/page.tsx
│   │   │   └── layout.tsx
│   │   ├── volunteers/
│   │   │   ├── page.tsx
│   │   │   ├── all-blood-donation-requests/page.tsx
│   │   │   ├── blood-camp-announcements/page.tsx
│   │   │   ├── important-announcements/page.tsx
│   │   │   ├── messages/page.tsx
│   │   │   ├── reports/page.tsx
│   │   │   ├── profile/page.tsx
│   │   │   └── layout.tsx
│   │   ├── donors/
│   │   │   ├── page.tsx
│   │   │   ├── my-donation-requests/page.tsx
│   │   │   ├── create-donation-request/page.tsx
│   │   │   ├── my-donations/page.tsx
│   │   │   ├── blood-camps/page.tsx
│   │   │   ├── important-announcements/page.tsx
│   │   │   ├── messages/page.tsx
│   │   │   ├── reports/page.tsx
│   │   │   ├── profile/page.tsx
│   │   │   └── layout.tsx
│   │   └── layout.tsx
│   └── layout.tsx
├── components/
│   ├── ui/
│   ├── Authentication/
│   │   ├── auth-shell.tsx
│   │   ├── Log_In_Form.tsx
│   │   └── Sign-Out.tsx
│   ├── Dashboards/
│   │   ├── Admin/
│   │   │   ├── Over-View.tsx
│   │   │   ├── All-Users.tsx
│   │   │   └── All-Blood-Requests.tsx
│   │   ├── Donors/
│   │   │   ├── Over-View.tsx
│   │   │   ├── My-Donation-Requests.tsx
│   │   │   ├── Create-Donation-Request.tsx
│   │   │   ├── My-Donations.tsx
│   │   │   ├── Blood-Camps.tsx
│   │   │   ├── Blood-Availability.tsx
│   │   │   ├── Important-Announcements.tsx
│   │   │   └── Registration_Form.tsx
│   │   ├── Sheare/
│   │   │   ├── AllBloodRequests.tsx
│   │   │   ├── Messages.tsx
│   │   │   ├── Reports.tsx
│   │   │   └── StaffOverview.tsx
│   │   ├── Volunteers/
│   │   │   ├── Over-View.tsx
│   │   │   ├── All-Blood-Requests.tsx
│   │   │   ├── Camp-Announcements.tsx
│   │   │   └── Important-Announcements.tsx
│   │   ├── DashboardContent.tsx
│   │   ├── DashboardShell.tsx
│   │   └── DashboardUi.tsx
│   ├── shared/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── Thime-Toggle.tsx
│   │   ├── ProfileMenu.tsx
│   │   ├── InitialsAvatar.tsx
│   │   ├── LocationSelects.tsx
│   │   ├── Profile.tsx
│   │   └── PersonalDetailsCard.tsx
│   ├── Home-Page/
│   │   ├── Hero-Banner.tsx
│   │   ├── QuickSearch.tsx
│   │   ├── UrgentRequests.tsx
│   │   ├── LiveAvailabilityCta.tsx
│   │   ├── LiveAvailabilityView.tsx
│   │   ├── LiveAvailabilityDetailView.tsx
│   │   ├── DonationRequestsDirectory.tsx
│   │   ├── RequestDetailView.tsx
│   │   ├── SearchDonorsView.tsx
│   │   ├── FundingView.tsx
│   │   ├── CompatibilityChecker.tsx
│   │   ├── CommunityReviews.tsx
│   │   └── ContactForm.tsx
│   ├── Sheare_Page/
│   ├── Service/
│   │   ├── CompatibilityCheckerPanel.tsx
│   │   └── SafetyGuideCompatibility.tsx
│   └── Secrete/
│       └── Profile.tsx
├── features/
│   ├── auth/
│   │   └── uploads.ts
│   ├── users/
│   ├── funding/
│   ├── analytics/
│   ├── chatbot/
│   └── locations/
├── hooks/
│   └── useApiQuery.ts
├── lib/
│   ├── api/
│   │   ├── config.ts
│   │   ├── client.ts
│   │   └── dashboard.ts
│   ├── auth/
│   │   └── client.ts
│   ├── constants/
│   │   ├── announcements.ts
│   │   ├── blood.ts
│   │   ├── districts.ts
│   │   ├── divisions.ts
│   │   ├── roles.ts
│   │   └── upazilas.ts
│   ├── data/
│   │   └── public-demo.ts
│   ├── types/
│   │   ├── admin-analytics.ts
│   │   ├── admin-user.ts
│   │   ├── announcement.ts
│   │   ├── api-response.ts
│   │   ├── auth-user.ts
│   │   ├── blood-camp.ts
│   │   ├── blood-group.ts
│   │   ├── blood-request.ts
│   │   ├── donation.ts
│   │   ├── funding.ts
│   │   ├── message-thread.ts
│   │   ├── public-directory.ts
│   │   ├── report.ts
│   │   ├── review.ts
│   │   ├── toast.ts
│   │   └── user-profile.ts
│   └── utils/
│       ├── clipboard.ts
│       ├── date.ts
│       ├── index.ts
│       └── toast.ts
└── styles/
    └── globals.css
## 3. Location data rule

- `lib/constants/divisions.ts`, `districts.ts`, `upazilas.ts` flat typed lists; প্রতিটি record-এ stable string `id` এবং parent id (`division_id` / `district_id`) থাকে।
- UI select-এর `value` সবসময় stable id; দৃশ্যমান label শুধু `name`। `bn_name` ভবিষ্যতের Bangla display-এর জন্য রাখা, এখন render করা হয় না।
- Shared `DistrictSelect` + `UpazilaSelect` (`components/shared/LocationSelects.tsx`) সব form/filter-এ ব্যবহৃত হয়; selected district-এর `district_id` দিয়ে upazila filter হয়, district না থাকলে upazila disabled এবং district change হলে selected upazila reset হয়।
- API payload/query-তে display name পাঠানোর প্রয়োজন হলে `getDistrictName` / `getUpazilaName` দিয়ে id → name map করা হয়; client-side pair validation `isValidUpazilaForDistrict(districtId, upazilaId)` দিয়ে হয় (backend-ও একই rule enforce করবে)।

```mermaid
sequenceDiagram
  participant UI as Page/Component
  participant H as Feature Hook
  participant API as API Client
  participant BE as Express API
  UI->>H: Query / mutation
  H->>API: typed request
  API->>BE: HTTP + credentials/JWT
  BE-->>API: standard envelope + DTO
  API-->>H: parsed data/error
  H-->>UI: loading / data / error
```

## 4. Rendering boundary

| Component | Default |
|---|---|
| Public content page | Server Component |
| Search/filter form | Client Component |
| Dashboard shell | Server wrapper + client auth gate |
| Tables/charts | Client only when interactive |
| Modal/dropdown/form | Client Component |
| Static safety/compatibility guide | Server Component |


## 6. Keep implementation simple (mandatory)

- Page/component-এ প্রয়োজনীয় logic রাখবে; logic সত্যিই reuse হলে তবেই আলাদা helper বা hook।
- `api.ts`/`queries.ts`/`mutations.ts`/`hooks/` সব feature-এ বাধ্যতামূলক নয়। প্রয়োজনীয় file-ই তৈরি করবে।
- TanStack Query server data-এর একমাত্র client cache; একই data local state-এ duplicate নয়।
- Local `useState` শুধু temporary UI interaction-এর জন্য (যেমন dialog open, selected tab, draft text)।
- React Hook Form form values রাখবে; একই form values আলাদা `useState`-এ রাখা যাবে না।
- Redux, Zustand, global chatbot store, generic repository/factory, অতিরিক্ত context বা wrapper নয়।
- Component ছোট ও readable রাখবে; abstraction শুধু repeated real use case থাকলে।

## 7. Critical boundary

Better Auth একবারই backend Express-এ configure। Frontend-এ official Better Auth client থাকবে। Cross-origin cookie/session ও JWT retrieval implementation-এর সময় backend-এর configured origin, trusted origins এবং Better Auth-এর current official client API অনুযায়ী verify করবে। JWT `localStorage`/`sessionStorage`-এ রাখবে না। Browser refresh-এর পর auth session পুনরুদ্ধার হবে Better Auth client দিয়ে; token wrapper memory-তে রাখবে।

**পরের ফাইল:** `03-DESIGN-SYSTEM-AND-STITCH-MAPPING.md`।
