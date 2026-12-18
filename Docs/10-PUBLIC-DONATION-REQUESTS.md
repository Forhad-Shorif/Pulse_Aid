# 10 — Public Donation Requests ও Request Details

## 1. Request directory

Route: `/donation-requests`। Public list শুধু active pending request। Filter: blood group, district; Cards/Table toggle Stitch অনুযায়ী। Pagination server-driven।

Columns: Recipient Name, Location, Blood Group, Date, Time, Action। Mobile card layout-এ একই information order রাখবে।

## 2. Request detail

Route: `/donation-requests/[id]`। Stitch content:
- Recipient/patient summary
- Hospital + full address
- Request note
- Requester information (backend safe DTO)
- Request progress
- Donation date/time
- Compatible donor summary
- Copy address / share link
- Donate Blood CTA

Detail data backend permission অনুযায়ী public summary বা authenticated private detail। Login ছাড়া donor identity/private contact reveal নয়।

## 3. Donate confirmation

Modal fields donor name/email read-only; confirm action:
1. Session active ও profile active check UI-level।
2. Confirm click-এ mutation pending state।
3. Backend atomic accept endpoint call।
4. Success-এ request status in-progress, donor assigned; invalidate request detail/list, own donations, dashboard।
5. Conflict (409) হলে “অন্য donor ইতোমধ্যে request গ্রহণ করেছেন” state।
6. API authoritative; UI optimistic assignment নয়।

## 4. Safety copy

“শেষ donation-এর পর নির্ধারিত বিরতি, health suitability ও hospital screening নিশ্চিত করুন”—কিন্তু app eligibility final medical decision নয়। Emergency হলে hospital blood bank/qualified healthcare staff-এর নির্দেশনা follow করতে হবে।

## 5. Errors

404 invalid/deleted request; 401 login; 403 blocked/ineligible role; 409 already accepted/status changed। Generic 500 message।

**পরের ফাইল:** `11-AUTH-PAGES-AND-REGISTRATION.md`।
