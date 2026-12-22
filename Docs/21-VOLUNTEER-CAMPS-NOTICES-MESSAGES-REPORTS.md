# 21 — Volunteer Camp, Notice, Messages ও Report Workflows

## 1. Camp Announcements

Volunteer can create/edit own camp:
- Title
- District
- Target/priority blood groups
- Venue + upazila
- Date, start/end time
- Instructions

List status: All Posted, Upcoming, Completed। Delete icon backend archive/delete contract না থাকলে archive action হিসেবে label হবে; hard delete নয়।

## 2. Important Notices

Form fields: title, category, priority, details। Edit own notice; publish/archive as allowed। Donor feed শুধু published notice।

## 3. Volunteer Messages

Sections:
- Message Admin
- Donor & Admin Messages
- Public Messages (home-page contact form queue via `/contact-messages`: list, Mark Reviewed, Delete, Post to Important Notices shortcut)

Volunteer can reply/mark reviewed only where authorized. No arbitrary thread access।

## 4. Volunteer Reports

Donor Reports Verification:
- Report ID
- Reported User & Issue
- Submitted By
- Status
- Volunteer Action: Verify & Send to Admin / Dismiss

Volunteer verification final user block/resolve নয়। Admin final decision নেয়।

## 5. Shared data state

All create/edit forms use RHF + Zod; date/time timezone helper; submit pending state; invalidate exact feature query। Owner/assignment restrictions backend enforce করবে।

**পরের ফাইল:** `22-FUNDING-AND-PAYMENT-UI.md`।
