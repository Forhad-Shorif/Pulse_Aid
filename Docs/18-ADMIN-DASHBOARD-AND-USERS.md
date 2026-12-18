# 18 — Admin Dashboard ও User Management

## 1. Admin Dashboard

Stitch content:
- Welcome header
- Blood Donation Requests Overview
- Daily / Weekly / Monthly chart selector
- Pending by Blood Group
- Urgent Pending Triage

KPI: Total Donors, Total Funds, Total Blood Requests। API `/analytics/admin`। Chart range allow-list `day | week | month`। Frontend aggregate করবে না; backend aggregate DTO দেবে।

## 2. All Users

Columns: User, Email, Blood & Location, Role, Status, Actions। Filters: All, Active, Blocked; pagination/search।

Actions:
- Block / Unblock
- Change role: donor / volunteer / admin
- View safe profile summary (if backend DTO allows)

## 3. UX safeguards

- Block confirmation modal; clear effect text।
- Role change confirmation।
- Self-block/self-demotion forbidden message।
- Last active admin cannot be blocked/demoted।
- Mutation success হলে list + analytics/profile cache invalidate।
- Role/status changes next API call-এ effective; UI reload/refresh current identity।

## 4. API

- GET `/admin/users`
- PATCH `/admin/users/:userId/status`
- PATCH `/admin/users/:userId/role`
- GET `/analytics/admin`

Exact query params backend contract অনুসরণ করবে। Frontend role/status values allow-list থেকে পাঠাবে।

## 5. Security

UI role check শুধু navigation/UX। Backend 403 enforcement authoritative। Auth identity `user` data safe DTO হিসেবে; password/session/account secrets কখনো render নয়।

**পরের ফাইল:** `19-ADMIN-REQUESTS-MESSAGES-REPORTS.md`।
