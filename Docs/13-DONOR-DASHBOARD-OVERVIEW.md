# 13 — Donor Dashboard Home

## 1. Stitch layout

- Welcome header + Active badge
- Recent Donation Requests (maximum 3)
- Upcoming Accepted Donation
- My Blood Availability Posts
- Post I Can Donate CTA
- Donor sidebar navigation

## 2. Data

- Own profile summary
- Own recent requests, limit 3
- Own accepted donation summary
- Own availability posts summary

Backend aggregate/DTO ব্যবহার করবে; frontend তিনটি unrelated collection fetch করে KPI বানাবে না।

## 3. Behavior

- Recent request নেই → Stitch empty state; table/card section hide বা empty message design অনুযায়ী।
- View all → `/dashboard/my-donation-requests`।
- Availability post CTA → create modal/page।
- Edit/delete own request only; status final হলে action hide/disable backend rule অনুযায়ী।
- Upcoming donation status/date server response থেকে।

## 4. Query state

Dashboard skeleton, partial widget loading, empty, error with retry। One widget failure হলে পুরো dashboard blank নয়।

## 5. Mutation invalidation

Create/update/delete request → recent requests + own requests + dashboard invalidate। Availability mutation → availability list + dashboard invalidate। Donation accept/commitment → donations + dashboard invalidate।

**পরের ফাইল:** `14-DONOR-REQUESTS-CREATE-EDIT.md`।
