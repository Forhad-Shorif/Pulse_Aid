# 03 — Design System ও Google Stitch Mapping

## 1. Design source of truth

Google Stitch export-এর ৪২টি HTML screen-ই visual reference; এর মধ্যে `home_page`-এর floating chatbot drawer এবং `ai_chatbot_opened_chat_box` expanded chat screen অন্তর্ভুক্ত। নতুন layout invent না করে screen structure, hierarchy, labels, spacing এবং interaction একই রাখা হবে। Responsive behavior implementation-এ optimize হবে; visual identity বদলানো হবে না।

## 2. Brand & visual tokens

- Brand: **PulseAid**
- Tone: trusted, calm, urgent-but-not-alarming, community-focused।
- Palette: deep red / rose primary, warm off-white surface, dark warm text; success green ও warning amber status-only।
- Export-এ পাওয়া primary palette values: `#B91C1C`, `#93000A`, `#FFF8F7`, `#271816`, `#5B403D`, `#FFFFFF`, `#F9DCD8`, `#FFB4AB`।
- Typography: **Mulish** (headings), **Instrument Sans** (body/UI), **Spline Sans Mono** (IDs/technical metadata)।
- Radius: Stitch-এর card/form feel অনুসরণ; common base 12px।
- Dark theme: export-এর dark surface/text token থেকে semantic theme; arbitrary invert নয়।

## 3. Semantic tokens

| Token | Usage |
|---|---|
| `primary` | Main CTA, active navigation, brand emphasis |
| `primary-foreground` | Text/icon on primary |
| `background` | Page background |
| `surface` | Card, modal, form section |
| `surface-muted` | Secondary panel/table header |
| `foreground` | Main text |
| `muted-foreground` | Helper/meta text |
| `border` | Subtle separators |
| `success` | Done/active/verified |
| `warning` | Urgent/attention |
| `destructive` | Block, delete, cancel |
| `info` | Neutral informational state |

Color literal component-এ ছড়াবে না; CSS variables + Tailwind semantic mapping ব্যবহার করবে।

## 4. Component rules

- Button: primary, secondary, outline, ghost, destructive; একই height/radius hierarchy।
- Card: consistent border, spacing, subtle shadow; dashboard card-এ বেশি decoration নয়।
- Form: visible label, helper/error, keyboard focus, disabled/loading state।
- Table: mobile-এ card/list fallback; horizontal overflow এড়াবে।
- Status badge: pending, in-progress, done, canceled, active, blocked—একই mapping।
- Modal: focus trap, Escape close, mobile bottom-sheet/full-width behavior।
- Empty state: icon + clear explanation + relevant CTA।
- Loading: skeleton; layout shift কমাবে।

## 5. Stitch screen inventory

| Area | Stitch screen |
|---|---|
| Public | Home, Donation Requests, Search Donors, Funding, Request Details |
| Auth | Login, Registration |
| Public profile | User Profile / public navbar state |
| Donor | Dashboard Home, My Requests, Create Request, Edit Request, My Donations, Blood Camps, Important Notices, Messages, Reports, Profile, Personal Details, Availability |
| Volunteer | Dashboard, All Requests, Camp Announcements, Important Announcements, Messages, Reports |
| Admin | Dashboard, All Users, All Requests, Messages, Reports |
| Guides | Safety Guide, Blood Compatibility, Privacy & Verification |
| Assistant | Home floating AI chatbot drawer, expanded AI chatbot open-chat screen |
| Forms | Profile edit, personal details add/edit, availability add/edit, camp add/edit, notice add/edit |

## 6. Component implementation standard

Figma/Stitch-এর layout, hierarchy, spacing, typography, color, radius ও interaction visual source of truth। shadcn/ui হলো component foundation—তার default look source of truth নয়। প্রতিটি page-এ shadcn/ui component Tailwind/CSS variables দিয়ে PulseAid tokens অনুযায়ী customize হবে।

| Need | Standard component/package |
|---|---|
| Buttons, inputs, select, checkbox, switch | shadcn/ui |
| Dialog/confirmation/dropdown/tabs | shadcn/ui |
| Form state + validation | React Hook Form + Zod |
| API loading/data/mutation | TanStack Query |
| Toast | Sonner |
| Dashboard charts | Recharts |
| Icons | Lucide React |
| Motion | Framer Motion only where Stitch requires it |

শুধু ব্যবহৃত shadcn/ui component install করবে। একই কাজে দ্বিতীয় component library নয়।

## 7. UX consistency

- Desktop public nav: Home, Donation Requests, Search Donors, Funding, Contact; auth/profile actions right side।
- Mobile public nav: compact header + accessible menu; desktop nav compress করবে না, dedicated mobile information hierarchy থাকবে।
- Dashboard sidebar mobile-এ drawer; topbar-এ page title, profile menu, notifications if API available।
- CTA copy Stitch-এর label থেকে নেবে; unnecessary English/Bangla mixing নয়।
- All dates/time Bangladesh user-facing format-এ দেখাবে; API UTC ISO string পাঠাবে।

## 7. Do not

- European locations/sample data নয়; Bangladesh districts/upazilas।
- Random gradients/glassmorphism নয়।
- Figma/Stitch-এ নেই এমন নতুন dashboard section নয়।
- Real medical advice বা donor eligibility decision frontend নিজে final করবে না।

**পরের ফাইল:** `04-ROUTING-AND-PAGE-MAP.md`।
