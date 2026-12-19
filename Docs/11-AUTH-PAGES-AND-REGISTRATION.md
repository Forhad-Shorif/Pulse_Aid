# 11 — Login ও Donor Registration Pages

## 1. Login screen

Stitch layout: centered branded panel, back-to-home, email, password visibility toggle, Sign in, Join as a Donor link। No social login।

Validation: required email + password; server auth error mapped to safe inline/toast feedback। Submit button duplicate click block করবে।

## 2. Registration screen

Fields:
- Full Name
- Email Address
- Avatar Photo (ImageBB)
- Blood Group: A+, A-, B+, B-, AB+, AB-, O+, O-
- District
- Upazila
- Password
- Confirm Password

Role preview “Default Role: Donor”; role value user-editable নয়।

## 3. Form implementation

- React Hook Form + Zod।
- District/upazila local reference data (`lib/constants/districts.ts`, `upazilas.ts`) থেকে।
- Select value stable string id; দৃশ্যমান label শুধু `name`। Upazila district selection-এর সঙ্গে dependent এবং district না choisলে disabled; district change হলে upazila reset।
- Password strength hint only; backend Better Auth policy final।
- Avatar: allowed MIME/type/size validation; upload backend proxy endpoint-এ; ImageBB API key কখনো browser-এ নয়।
- Image upload failure হলে registration form data preserve।
- Registration success-এর পর profile setup API idempotent call।

## 4. UX states

Loading, invalid input, email already used, network failure, image upload failure, auth success but profile setup retry, session restored। Submit button disabled only while action in progress।

## 5. Security

- Role, account status, user ID, createdAt frontend payload-এ পাঠাবে না।
- Confirm password backend-এ persist নয়।
- Password/confirmation analytics/logging-এ যাবে না।
- Avatar URL arbitrary external domain থেকে accept নয়; backend ImageBB validation contract অনুসরণ।

**পরের ফাইল:** `12-PROFILE-AND-PERSONAL-DETAILS.md`।
