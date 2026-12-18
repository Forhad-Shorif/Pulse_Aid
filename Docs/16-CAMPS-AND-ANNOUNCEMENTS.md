# 16 — Blood Camps ও Important Announcements

## 1. Donor Blood Camps

Screen: Upcoming Blood Donation Camps। Card fields: title, district/upazila, venue, date/time, target blood group, instructions, Interest CTA if backend supports attendee interest. Backend final collection `bloodCamps`; current schema does not include attendance/RSVP collection, তাই “I'm Interested” UI click tracking persist করার আগে backend contract update লাগবে। Fake success দেখানো যাবে না।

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
