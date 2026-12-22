# 16 — Blood Camps ও Important Announcements

## 1. Donor Blood Camps

Screen: Upcoming Blood Donation Camps। Card fields: title, district/upazila, venue, date/time, target blood group, instructions, Interest CTA। Backend collection `bloodCamps` with separate `Camp_Interests` collection (`campId`, `donorUserId` unique pair)। Public `GET /blood-camps` includes `interestedCount` and, for signed-in donors, `interested`। Active donor interest toggle uses idempotent `POST /blood-camps/:id/interest` and `DELETE /blood-camps/:id/interest`; fake success দেখানো যাবে না।

## 2. Volunteer Camp Management

Volunteer screen: list + New Announcement form। Fields:
- Camp/Event Title
- District
- Priority Group
- Hospital/Venue & Upazila
- Date
- Start Time / End Time
- Instructions for Donors

Volunteer নিজের camp create/edit/archive করবে। Server `createdByUserId`, status, timestamps set করবে। Admin moderation আলাদা permission।

## 3. Important Announcements

Donor/Volunteer view published notices। Fields: title, category (Emergency Alert, Safety Guideline, Hospital Notice, General Update), priority (High/Normal), details, publish/expiry state।

## 4. Volunteer notice management

New/Edit form। Volunteer own notice edit/archive; publish state backend অনুমোদিত workflow অনুযায়ী। Audience field Stitch form-এ নেই; default `all`, UI-তে না দেখালে frontend থেকে invent নয়।

## 5. States

Upcoming, completed, archived, empty, loading, error। Expired/archived content public donor feed-এ দেখাবে না। Date display Asia/Dhaka; API UTC।

**পরের ফাইল:** `17-MESSAGES-AND-REPORTS.md`।
