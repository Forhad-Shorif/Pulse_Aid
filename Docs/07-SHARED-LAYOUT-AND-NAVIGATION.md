# 07 — Shared Layout, Navbar, Footer ও Dashboard Shell

## 1. Public layout

Public navbar/footer components currently live in `components/shared/`:
- `Navbar.tsx`
- `Footer.tsx`
- `ProfileMenu.tsx`
- `Thime-Toggle.tsx`
- `InitialsAvatar.tsx`

Navbar items: Home, Donation Requests, Search Donors, Funding, Contact। Right side login/Join as Donor; authenticated হলে avatar dropdown। Mobile menu keyboard accessible হবে।

## 2. Dashboard shell

`components/Dashboards/{Admin,Donors,Volunteers}/` role pages/forms + `components/Dashboards/Sheare/` shared request/messages/reports/staff overview + `components/shared/` shared UI (`Profile`, `PersonalDetailsCard`, `LocationSelects`):
- `DashboardShell.tsx` (renders `app/components/Dashboard-SideBar.tsx`)
- `DashboardContent.tsx` (role gate)
- `DashboardUi.tsx` (cards, inputs, empty/error/loading states)
- `app/components/Dashboard-SideBar.tsx` (self-contained role navigation + user menu + sign out)

Sidebar role অনুযায়ী navigation map থেকে তৈরি হবে; page component-এ আলাদা hardcoded sidebar নয়।

## 3. Role navigation

| Donor | Volunteer | Admin |
|---|---|---|
| Dashboard | Dashboard | Dashboard |
| My Donation Requests | All Blood Requests | All Users |
| My Donations | Camp Announcements | All Blood Requests |
| Create Request | Important Notices | Messages |
| Blood Camps | Messages | Reports |
| Important Notices | Reports | Profile |
| Messages | Profile | |
| Reports | | |
| Profile | | |

## 4. Responsive behavior

- Desktop: persistent sidebar + content area।
- Tablet: collapsible sidebar; content min-width control।
- Mobile: sidebar drawer; topbar menu button; touch target minimum 44px।
- Tables mobile-এ summary cards/stacked rows; প্রয়োজন হলে clear horizontal scroll affordance।
- Fixed bottom action শুধু mobile-এ এবং content overlap না করে।

## 5. Navigation state

Active route exact/prefix matching carefully করবে; `/dashboard/{role}` home link শুধু exact match-এ active হবে, nested sub-route respective menu link-এ active হবে। Browser back/forward state preserve। Logout-এর পর private cache clear।

## 6. Accessibility

- Skip link।
- `aria-current="page"` active nav।
- Drawer/modal focus management।
- Icon-only control accessible label।
- Color alone দিয়ে active/status বোঝাবে না।

**পরের ফাইল:** `08-PUBLIC-HOME-PAGE.md`।
