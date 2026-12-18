# 12 — Profile, Personal Details ও Avatar Management

## 1. Profile page

Stitch fields: Full Name, Email (locked), Blood Group, Last Donation Date, Phone Number, Donor Availability, District, Upazila, Avatar URL। Dashboard profile screen-এ core identity details।

Email read-only; Better Auth identity change flow আলাদা অনুমোদিত না থাকলে edit UI নয়।

## 2. Personal details

Optional add/edit fields:
- Profession / Occupation
- Workplace / Institution
- Date of Birth
- Gender
- Emergency Contact Number
- National ID / Student ID (Optional)
- Present Address
- Permanent Address
- Short Bio / Donor Note

Sensitive optional data; donor নিজে দেখতে/edit করবে। Admin/Volunteer-এর default access নয়।

## 3. API flow

- GET `/users/me/profile`
- PATCH `/users/me/profile`
- GET/PUT `/users/me/personal-details`
- POST `/uploads/avatar`

API endpoint spelling backend final docs অনুযায়ী। UI feature service-এ mapping থাকবে।

## 4. Edit behavior

- Read mode → Edit → controlled form → Save/Cancel।
- Cancel করলে unsaved local state discard।
- Save success profile cache update।
- Email locked visually and semantically।
- Last donation date user-entered হলে clearly label as self-reported; verified donation history থেকে calculated date আলাদা।

## 5. Privacy

National ID/student ID public donor search-এ কখনো নয়। Emergency contact/addresses public নয়। Avatar image URL ছাড়া raw upload file app DB-তে রাখবে না; backend response safe DTO দেবে।

**পরের ফাইল:** `13-DONOR-DASHBOARD-OVERVIEW.md`।
