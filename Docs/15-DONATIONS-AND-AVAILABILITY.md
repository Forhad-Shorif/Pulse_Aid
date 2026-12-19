# 15 — My Donations ও Donor Availability

## 1. My Donations

Filters: All, In Progress, Done, Canceled। Columns: Recipient, Hospital & Location, Requester, Date & Time, Group, Status, Actions।

- Only authenticated donor's donation commitments।
- Release/cancel commitment modal: Keep Commitment / Cancel Donation।
- Backend allowed transition ও request consistency enforce করবে।
- Donation history immutable/auditable; frontend delete action নয়।

## 2. Availability post

Fields: Blood Group, Available Time, District, Upazila, Specific Area/Landmark, Phone/WhatsApp, Direct Email, Short Note। District/upazila shared id-based selects: district change হলে upazila reset, district না choisলে upazila disabled, valid pair ছাড়া submit নয়। Donor consent checkbox/explicit visibility control must be included where backend contract supports it; contact visibility default private।

## 3. Edit/pause/withdraw

Stitch supports post/edit. UI status options backend contract অনুযায়ী active/paused/expired/withdrawn; UI নিজে new status invent করবে না। Update only own post।

## 4. Privacy UX

- Search result-এ contact details only opted-in।
- Expiry clear show।
- Donor availability post donation eligibility certification নয়।
- User can withdraw contact consent; mutation success-এর পর public search cache invalidate।

## 5. Queries

- GET own availability
- POST create
- PATCH update/pause
- DELETE/withdraw according to backend contract
- GET public availability search integrated with donor search

**পরের ফাইল:** `16-CAMPS-AND-ANNOUNCEMENTS.md`।
