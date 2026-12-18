# 04 — Routing, Page Map ও Access Rules

## 1. Public routes

| URL | Page | Access |
|---|---|---|
| `/` | Home | Public |
| `/donation-requests` | Pending request directory | Public |
| `/donation-requests/[id]` | Request detail | Login required for private details/accept action |
| `/search-donors` | Donor search | Public |
| `/funding` | Funding page | Public read; login for checkout |
| `/login` | Login | Guest |
| `/register` | Donor registration | Guest |
| `/services/safety-guide` | Safety guide | Public |
| `/services/blood-compatibility` | Compatibility guide | Public |
| `/services/privacy-verification` | Privacy & verification | Public |

## 2. Shared authenticated routes

| URL | Page | Access |
|---|---|---|
| `/dashboard` | Role-aware dashboard home | All 3 roles |
| `/dashboard/profile` | Profile | All 3 roles |
| `/dashboard/messages` | Messages | Authenticated participant |
| `/dashboard/reports` | Reports | Authenticated; own/assigned scope |

## 3. Donor routes

| URL | Page |
|---|---|
| `/dashboard/my-donation-requests` | Own request list |
| `/dashboard/create-donation-request` | Create request |
| `/dashboard/my-donations` | Donation commitments/history |
| `/dashboard/blood-camps` | Published camps |
| `/dashboard/important-announcements` | Published notices |

## 4. Volunteer routes

| URL | Page |
|---|---|
| `/dashboard/all-blood-donation-requests` | All request queue; status-only actions |
| `/dashboard/blood-camp-announcements` | Manage own camps |
| `/dashboard/important-announcements` | Manage own notices |

## 5. Admin routes

| URL | Page |
|---|---|
| `/dashboard/all-users` | User management |
| `/dashboard/all-blood-donation-requests` | Full request management |

Admin/Volunteer একই all-requests path share করবে; role অনুযায়ী columns/actions আলাদা। UI permission display backend authorization-এর বিকল্প নয়।

## 6. Navigation rules

- Public navbar login state অনুযায়ী Login/Join CTA অথবা avatar dropdown দেখাবে।
- Avatar dropdown: My Profile, Dashboard, Logout।
- Dashboard sidebar role অনুযায়ী menu filter করবে।
- Unauthorized route-এ access denied/redirect; menu hide করা security control নয়।
- Unknown route Next.js `not-found` UI দেখাবে।
- Login redirect `callbackUrl` allow-list/internal path only; external URL গ্রহণ নয়।

## 7. Route implementation rule

Route page thin থাকবে: feature page component import করবে। Data query, validation ও business logic feature/lib layer-এ থাকবে। URL slug/ID validate না করে API call করবে না।

**পরের ফাইল:** `05-AUTHENTICATION-AND-SESSION.md`।
