# 08 — Public Home Page

## 1. Stitch section order

1. Public navbar + emergency helpline strip।
2. Hero: “Someone near you needs blood. You can help.”
3. Primary CTA: Join as a Donor; secondary CTA: Search Donors।
4. Hero search controls: Blood Group + District + Find Now।
5. Impact metrics: active donors, lives supported, response metric (backend data available হলে; না হলে mock সংখ্যা নয়)।
6. Urgent blood requests preview।
7. Blood compatibility teaser।
8. “Can I Donate Today?” short eligibility check UI।
9. Donor/recipient/volunteer stories + review list।
10. Contact form / emergency coordination।
11. Footer: Platform, Portals & Guides, helpline, privacy/safety links।

## 2. Data source

| Section | API |
|---|---|
| Impact metrics | `/analytics/public` only if backend exposes safe public aggregate; otherwise omit |
| Urgent requests | `/requests?status=pending&limit=...` |
| Compatibility | Static frontend content from reviewed guide |
| Reviews | `/reviews?page=1&limit=4` approved only (home); `/reviews` page shows latest 20 per page |
| Contact | `POST /contact-messages` |

## 3. Interactions

- Hero Search → `/search-donors` with validated query params; results only after user submits.
- Join as Donor → `/register`।
- View all pending → `/donation-requests`।
- Review form → name/role/district/blood group/review; backend moderation state respected। Home section latest 4 approved দেখাবে (desktop 4/row, mobile 2/row), “View All Reviews” → `/reviews`।
- Contact form → name/email/message; rate limit and success/failure feedback।
- Eligibility checker is informational only; no medical clearance claim.

## 4. Empty/error states

No urgent requests: calm empty state, search donors CTA। Reviews unavailable: hide section or approved fallback content explicitly managed as static content; fake reviews নয়। Contact failure: preserve typed message and show retry.

## 5. Responsive

Hero mobile-এ single column; search form stacked; stats compact; request cards 1-column. Desktop two-column hero with visual area consistent with Stitch export.

**পরের ফাইল:** `09-PUBLIC-DONOR-SEARCH.md`।
