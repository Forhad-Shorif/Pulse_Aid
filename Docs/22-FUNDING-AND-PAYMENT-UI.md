# 22 — Funding Page, Checkout ও Payment State

## 1. Public Funding page

Stitch sections:
- Support emergency blood logistics
- Give Fund
- Where your support goes: Cold-Chain & Screening Kits, Emergency Hospital Transport, District Blood Camps
- Recent contributions
- Donor Name, Amount, Gateway, Funding Date

Recent contribution list শুধু backend public-safe fields। Donor privacy setting/anonymous option backend support না করলে নাম গোপন করার fake toggle নয়।

## 2. Give Fund modal

Quick amounts: ৳500, ৳1,000, ৳2,500, ৳5,000; custom amount; gateway: SSLCommerz / Stripe; Proceed to Pay।

Validate positive integer BDT amount + backend min/max policy। Gateway availability backend config থেকে; unavailable provider UI-তে disabled/hidden।

## 3. Checkout flow

```mermaid
sequenceDiagram
  participant U as Donor
  participant W as Web
  participant B as Backend
  participant G as Gateway
  U->>W: Amount + provider
  W->>B: POST /fundings/checkout
  B->>G: Create checkout session
  G-->>B: Checkout URL/reference
  B-->>W: Pending transaction + URL
  W->>G: Redirect
  G->>B: Signed webhook/IPN
  B-->>W: Verified payment status via API
```

Frontend success/cancel return URL payment success প্রমাণ নয়। UI backend verified status fetch করবে। Client নিজে funding ledger write করবে না।

## 4. History & dashboard

Donor own funding history; Admin/Volunteer aggregate totals only as backend allows। Admin safe payment metadata; no gateway secrets।

## 5. Error/security

Duplicate checkout click block; no auto-retry payment mutation; pending state; webhook delay message; failed/canceled state; idempotent reference display। Amount/transaction status frontend থেকে trusted নয়।

**পরের ফাইল:** `23-GUIDES-CONTACT-REVIEWS-CHATBOT.md`।
