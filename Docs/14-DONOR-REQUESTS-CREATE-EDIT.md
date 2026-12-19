# 14 — Donor My Requests, Create ও Edit Request

## 1. My Donation Requests

Route `/dashboard/my-donation-requests`। Filters: All, Pending, In Progress, Done, Canceled। Server pagination। Table/card fields: recipient, location, date/time, blood group, status, donor details only when allowed, actions।

## 2. Create form

Fields: Requester Name/Email (read-only from profile), Recipient Name, Blood Group, Recipient District, Upazila, Hospital Name, Full Address, Donation Date, Donation Time, Request Message।

- Requester identity server session থেকে; form display read-only।
- Status server default `pending`; client status পাঠাবে না।
- Blocked user create করতে পারবে না।
- Date/time local Bangladesh input; API ISO UTC conversion helper ব্যবহার।
- Past date/invalid time client UX validation + backend validation।
- District/upazila shared `DistrictSelect`/`UpazilaSelect` এর id-based; selected upazila selected district-এর হতে হবে, invalid pair client-side validate হয়, API payload-এ display name map হয়।

## 3. Edit

Stitch edit form: Requester locked; recipient, group, district/upazila, hospital, address, date/time, message editable। Only owner and allowed statuses (normally pending) can edit। Backend response authoritative।

## 4. Delete/cancel

Delete modal confirm। Backend soft-delete policy/endpoint অনুযায়ী। In-progress/done/canceled request hard delete নয়। UI confirmation-এর পর mutation; failed হলে row state restore/invalidate।

## 5. Status action

Done/cancel action backend state transition অনুযায়ী; final status হলে edit/delete/action hide। In-progress assigned donor info display permission-scoped।

## 6. Error mapping

401 login, 403 blocked/not owner, 404 unavailable, 409 status changed, 422 field validation, 429 rate limit।

**পরের ফাইল:** `15-DONATIONS-AND-AVAILABILITY.md`।
