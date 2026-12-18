# 20 — Volunteer Dashboard ও All Donation Requests

## 1. Volunteer Dashboard

Stitch content:
- Welcome header
- Blood Donation Requests Overview
- Daily / Weekly / Monthly chart selector
- Pending by Group

KPI same aggregate family as Admin where backend permission allows। Individual funding/payment details নয়।

## 2. All Blood Donation Requests

Route `/dashboard/all-blood-donation-requests` shared with Admin, but volunteer UI:
- All/Pending/In Progress/Done/Canceled tabs
- Recipient, Location, Date & Time, Group, Status, Donor Info, Status Actions
- Pagination

## 3. Allowed actions

Volunteer only status update according to backend state transition. No request owner edit, delete, user block, role change, payment detail, final report decision।

## 4. Status mutation

Use backend PATCH `/requests/:id/status` (exact route in backend module contract)। Request current state query; allowed target state; on success invalidate request lists and dashboard analytics। Stale/invalid transition 409 message।

## 5. Role distinction

Admin/Volunteer route same হলেও navigation/action config role-aware। Never rely on client role alone to authorize; server checks current profile role/status each request।

**পরের ফাইল:** `21-VOLUNTEER-CAMPS-NOTICES-MESSAGES-REPORTS.md`।
