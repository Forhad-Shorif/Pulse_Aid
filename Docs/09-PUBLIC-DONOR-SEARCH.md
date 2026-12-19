# 09 — Public Donor Search ও Availability Results

## 1. Screen: Search Donors

Tabs: Registered Donors / Live Availability Posts। Quick blood-group chips, Blood Group, District, Upazila, compatible donor toggle, Search Donors button।

## 2. Search behavior

- Initial page load-এ donor list fetch করবে না।
- User submit না করা পর্যন্ত result section empty prompt থাকবে।
- Required: blood group + district; upazila optional/required backend validation contract অনুযায়ী।
- Compatible donor option checked হলে backend-compatible blood groups filter করবে; compatibility matrix frontend থেকে trusted rule হিসেবে server override নয়।
- District change হলে upazila options reset ও refetch।
- District dropdown-এর option value stable district id; upazila dropdown শুধু selected district-এর `district_id`-এর upazila দেখাবে এবং district না choisলে disabled থাকবে। UI-তে শুধু `name` দেখা যাবে।
- Search state/URL param id-based; API-তে পাঠানোর আগে display name map হবে।
- Query URL-এ shareable search params রাখতে পারে; page mount-এ auto-submit নয়।

## 3. Result DTO

Only consented and safe fields: display name, blood group, district/upazila, availability window, approximate area (if opted-in), verified/active indicator, allowed contact method। Email/phone only when donor explicitly opted-in and backend returns contact permission.

## 4. Availability

Donor dashboard থেকে availability post:
- Blood group
- Available time/window
- District/upazila
- Specific area/landmark
- Phone/WhatsApp and direct email consent
- Short note

Search results availability active/expiry state অনুযায়ী। Expired/paused/withdrawn post public result নয়।

## 5. PDF export

Assignment optional challenge. Result set backend pagination অনুযায়ী complete dataset export endpoint বা bounded client export; arbitrary unbounded fetch নয়। PDF-এ only consented fields, generated time, privacy notice। Export endpoint না থাকলে feature defer করবে; frontend-এ অন্য users' private data scrape নয়।

## 6. Security UX

Search result-এ contact reveal করার আগে API-provided permission। Phone/email DOM-এ hidden CSS দিয়ে রেখে দেওয়া নিরাপদ নয়। Donor consent revoke করলে পরের API response-এ contact আর ফেরত আসবে না।

**পরের ফাইল:** `10-PUBLIC-DONATION-REQUESTS.md`।
