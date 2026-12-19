# 04 — Routing, Page Map ও Access Rules

## 1. Public routes

| URL | Page | Access |
|---|---|---|
| `/` | Home | Public |
| `/donation-requests` | Pending request directory | Public |
| `/donation-requests/[id]` | Request detail | Login required for private details/accept action |
| `/search-donors` | Donor search + live availability tab | Public |
| `/live-availability` | Live donor availability posts | Public |
| `/live-availability/[id]` | Availability post detail + contact | Public |
| `/funding` | Funding page | Public read; login for checkout |
| `/login` | Login | Guest |
| `/register` | Donor registration | Guest |
| `/services/safety-guide` | Safety guide | Public |
| `/services/blood-compatibility` | Compatibility guide | Public |
| `/services/privacy-verification` | Privacy & verification | Public |

## 2. Shared authenticated dashboard routes

`/dashboard` root route নেই; প্রতিটি role নিজের portal home path ব্যবহার করবে। Shared dashboard layout শুধু shell/sidebar render করে, role-specific layout guard access control দেখায়।

| URL | Page | Access |
|---|---|---|
| `/dashboard/admin` | Admin dashboard home | Admin |
| `/dashboard/volunteers` | Volunteer dashboard home | Volunteer |
| `/dashboard/donors` | Donor dashboard home | Donor |
| `/dashboard/{role}/profile` | Profile | Matching role |
| `/dashboard/{role}/messages` | Messages | Matching role; authenticated participant |
| `/dashboard/{role}/reports` | Reports | Matching role; own/assigned scope |

## 3. Donor routes

| URL | Page |
|---|---|
| `/dashboard/donors/my-donation-requests` | Own request list |
| `/dashboard/donors/create-donation-request` | Create request |
| `/dashboard/donors/my-donations` | Donation commitments/history |
| `/dashboard/donors/blood-camps` | Published camps |
| `/dashboard/donors/important-announcements` | Published notices |

## 4. Volunteer routes

| URL | Page |
|---|---|
| `/dashboard/volunteers/all-blood-donation-requests` | All request queue; status-only actions |
| `/dashboard/volunteers/blood-camp-announcements` | Manage own camps |
| `/dashboard/volunteers/important-announcements` | Manage own notices |

## 5. Admin routes

| URL | Page |
|---|---|
| `/dashboard/admin/all-users` | User management |
| `/dashboard/admin/all-blood-donation-requests` | Full request management |

Admin/Volunteer আলাদা role-scoped path ব্যবহার করবে; shared UI component ভেতরে role অনুযায়ী columns/actions দেখাবে। UI permission display backend authorization-এর বিকল্প নয়।
## 6. Navigation rules

- Public navbar login state অনুযায়ী Login/Join CTA অথবা avatar dropdown দেখাবে।
- Avatar dropdown: My Profile, Dashboard (নিজের role portal), Logout।
- Dashboard sidebar logged-in user-এর role অনুযায়ী menu দেখাবে এবং Dashboard link নিজের role home path-এ যাবে।
- Unauthorized route-এ access denied/redirect; menu hide করা security control নয়।
- Unknown route Next.js `not-found` UI দেখাবে।
- Login redirect `callbackUrl` allow-list/internal path only; external URL গ্রহণ নয়।

## 7. Route implementation rule

Route page thin থাকবে: feature page component import করবে। Data query, validation ও business logic feature/lib layer-এ থাকবে। URL slug/ID validate না করে API call করবে না।

**পরের ফাইল:** `05-AUTHENTICATION-AND-SESSION.md`।
