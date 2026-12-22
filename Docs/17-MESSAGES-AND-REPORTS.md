# 17 — Messages ও Reports (Donor, Volunteer, Admin)

## 1. Messages UI

Donor: Messages to Volunteer, compose to Volunteer Desk, thread list, replies।  
Volunteer: Donor & Admin Messages, Public Messages/assigned queue, compose to Admin, Mark Reviewed।  
Admin: Admin Messages, escalated/admin-directed threads, replies।

Backend collections: `messageThreads`, `messages`। Participant list, sender, createdAt server-controlled। Thread participant ছাড়া read/reply করতে পারবে না।

## 2. Message form

Recipient fixed by route/allowed recipient policy; Topic/Subject; Message। User-provided recipient ID blindly trust নয়। Backend role-based routing allow-list enforce করবে।

## 3. Message interactions

- Thread list + active thread.
- Send reply mutation.
- Own-message delete: sender-only soft delete (`DELETE /messages/threads/:id/messages/:messageId`); backend DTO exposes `canDelete` so trash icon appears only on own messages.
- Conversation delete: participant-scoped soft delete of thread + all messages (`DELETE /messages/threads/:id`), confirmed via dialog before refetch.
- Mark Reviewed only volunteer authorized thread action.
- Unread badge only API count থেকে।

## 4. Reports

Donor report form: Reported Person/Account, Details & Evidence; Reviewer fixed/enforced as Volunteer queue routing। User chooses reviewer নয়।

Flow:
1. Donor submits → submitted.
2. Volunteer reviews assigned report → verify for admin or dismiss.
3. Admin final decision → resolve/dismiss/escalate; block action if justified and permitted.
4. Report status/history owner-safe view।

## 5. Privacy & safety

Evidence upload constraints backend contract অনুযায়ী; public URL leak নয়। Reported user-এর identity/report detail reporter/authorized reviewer/admin ছাড়া expose নয়। Messages/report content analytics বা console log-এ নয়।

## 6. Error handling

409 already reviewed/status changed; 403 not participant/assigned; 404 not found; 413 evidence too large; 429 abuse limit।

**পরের ফাইল:** `18-ADMIN-DASHBOARD-AND-USERS.md`।
