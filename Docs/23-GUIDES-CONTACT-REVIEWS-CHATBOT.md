# 23 — Safety, Compatibility, Privacy, Contact, Reviews ও Chatbot Scope

## 1. Safety Guide

Stitch topics: 24/7 Emergency Dispatch, Upazila-Level Matching, District Blood Camps, Blood Compatibility, Donor Safety, 90-Day Minimum Interval, Age & Weight Requirements, Hospital Cross-Matching, Pre/Post Donation Care।

Content medical authority নয়; current clinical guidance অনুযায়ী qualified professional review ছাড়া hard-coded eligibility advice publish করবে না।

## 2. Blood Compatibility Guide

Interactive RBC compatibility checker + complete matrix। Static reviewed content; selected blood group অনুযায়ী donor/recipient-compatible groups show। UI disclaimer: actual transfusion compatibility hospital blood bank cross-match ছাড়া নির্ধারিত নয়।

## 3. Privacy & Verification

Topics: Request Verification, Contact Privacy, Zero-Brokerage Policy, account data handling, locked primary email, Report & Moderation Desk। Static public guide; personal verification status only authenticated backend data।

## 4. Contact & Reviews

Home contact form → `POST /contact-messages`; review form → `POST /reviews`; public list only approved reviews। Rate-limit and backend validation। Home page-এ latest 4 approved reviews দেখাবে (desktop 4/row, mobile 2/row); public `/reviews` page-এ latest 20 approved reviews per page pagination সহ দেখাবে। Volunteer dashboard `/dashboard/volunteers/reviews` page-এ সব review (pending/approved/rejected) দেখা যাবে এবং volunteer approve/reject করতে পারবে; approved review-ই public হবে। Admin portal-এ আলাদা review moderation UI page add নয় (existing admin API থাকবে)।

## 5. PulseAid AI Assistant — Stitch approved

Stitch ZIP-এ `home_page/code.html`-এর floating chatbot trigger/drawer এবং `ai_chatbot_opened_chat_box/code.html`-এর expanded chat presentation আছে। Chatbot আর deferred UI নয়; design approved, implementation backend/provider readiness-এর পরে হবে।

### UI elements
- Fixed floating smart-toy trigger; click করলে bottom-right drawer open, close button দিয়ে close।
- Responsive drawer: viewport width অনুযায়ী fit, desktop-এ compact max width; opened screen প্রায় 400px reference width।
- Header: PulseAid AI Assistant, status chip (`Fast` homepage compact widget / `Live` expanded screen), subtitle `Instant answers · EN & বাংলা` বা `Friendly blood donation guide · EN & বাংলা`। Status text UI label, uptime guarantee নয়।
- Message feed, user/assistant bubble, assistant reply copy action, typing dots।
- Quick-topic chips: Eligibility, Preparation, Process, Aftercare, 90-Day Gap, Compatibility।
- Composer, send action, visible healthcare professional disclaimer।
- Delete icon → “Clear chat history?” confirmation → Cancel / Yes, Delete।

### Behaviour
- English ও বাংলা input; response user language অনুযায়ী।
- Session history `sessionStorage`-এ (`pulseaid_chat_history`) — Stitch sample behaviour; backend transcript collection নেই।
- Quick-topic chip সাধারণ user message হিসেবে submit হবে।
- Empty message submit নয়; pending অবস্থায় duplicate send guard; error হলে user message preserve।
- Copy action শুধু assistant message text copy করবে।
- Clear confirm current session history reset করবে; cancel করলে history অপরিবর্তিত।

### AI/backend boundary
- Frontend feature details: Backend `01–09-CHATBOT-*.md` docs are not frontend authority for UI; API contract will follow backend `03-CHATBOT-API-ROUTES.md` and shared typed API conventions.
- Real AI provider response; Stitch HTML-এর `getSmartReply()`/hard-coded `botReplies` production implementation নয়।
- Provider key, system prompt ও safety policy server-only।
- Public endpoint হলেও rate-limit, input/history/output limits বাধ্যতামূলক।
- Medical diagnosis, prescription বা personal eligibility guarantee নয়; visible disclaimer এবং professional referral থাকবে।
- No voice, uploads, streaming, transcript cloud sync, chatbot admin panel বা human handoff—Stitch-এ নেই।

### Medical content warning
Stitch sample code-এ 18–60 years, 50 kg, 90 days এবং কিছু preparation/process/aftercare numeric claims রয়েছে। এগুলো design/demo sample; qualified local clinical review ছাড়া definitive medical advice হিসেবে hard-code করা যাবে না। Blood compatibility answer-এ hospital cross-match requirement সবসময় থাকবে।

### Frontend source of truth
UI: `03-DESIGN-SYSTEM-AND-STITCH-MAPPING.md` + এই section। API: backend chatbot API contract। State: feature-local React state + sessionStorage; Redux/global store নয়।

## 6. No invented UI

Safety guide, compatibility, privacy screens export অনুযায়ী। New admin content editor, verification upload portal, voice assistant বা chatbot settings page add নয়।

**পরের ফাইল:** `24-FORMS-RESPONSIVE-ACCESSIBILITY-AND-STATES.md`।
