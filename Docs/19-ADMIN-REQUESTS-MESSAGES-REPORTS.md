# 19 — Admin Request Management, Messages ও Reports

## 1. All Blood Donation Requests

Route `/dashboard/all-blood-donation-requests`। Tabs: All, Pending, In Progress, Done, Canceled। Pagination, filter, search। Admin action menu backend allow-list অনুযায়ী; delete হলে confirmation এবং soft-delete।

## 2. Request management

Admin may view/manage request fields/status within backend policy। Request status update associated `donations` consistency maintain করবে; frontend multiple API call করে workflow orchestrate করবে না। Mutation success query invalidation।

## 3. Admin Messages

Admin-directed/escalated threads only। View/reply; no unrestricted access to all private donor conversations। Thread participant/authorization backend DTO অনুযায়ী।

## 4. Admin Reports

Queue fields: Report ID, Verified Case, Verified By, Status, Final Action। Actions: Block User, Resolve, Dismiss/Escalate per backend contract। Final decision modal-এ target user ও consequence স্পষ্ট।

## 5. Audit visibility

Admin action success response-এর পরে audit event backend writes; UI audit log route Stitch screen-এ নেই—তাই নতুন UI page add নয়। Backend audit logging UI ছাড়াই চলবে।

## 6. State handling

- Status tabs count server-provided হলে use; না হলে separate count endpoint।
- Filter/page query key।
- Destructive action pending lock।
- 409 stale state → refresh list।
- Error হলে optimistic deletion persist নয়।

**পরের ফাইল:** `20-VOLUNTEER-DASHBOARD-AND-REQUESTS.md`।
