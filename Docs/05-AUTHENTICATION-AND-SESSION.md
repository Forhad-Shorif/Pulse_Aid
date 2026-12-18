# 05 — Better Auth Client, Login, Registration ও Session Flow

## 1. Authority

- Better Auth server শুধু Express backend-এ।
- Next.js-এ শুধু Better Auth React client।
- Signup public role সবসময় `donor`; frontend role পাঠাবে না।
- User identity Better Auth; application role/status backend `userProfiles` থেকে।
- JWT `localStorage`/`sessionStorage`-এ নয়।

## 2. Auth client

`src/lib/auth/client.ts` একমাত্র Better Auth client configuration রাখবে। `baseURL` হবে backend origin-এর `/api/auth` configuration অনুযায়ী। `credentials: include`/cross-origin cookie আচরণ backend CORS, trusted origins এবং cookie settings-এর সঙ্গে test করবে। Better Auth-এর installed version-এর official client API অনুসরণ করবে; tutorial-ভিত্তিক অনুমান নয়।

## 3. Registration flow

```mermaid
sequenceDiagram
  participant U as User
  participant W as Next.js
  participant A as Better Auth API
  participant P as Profile API
  U->>W: Registration form
  W->>A: sign up name/email/password
  A-->>W: Auth identity/session
  W->>P: POST /api/v1/users/me/profile
  P-->>W: donor profile ready
  W-->>U: Dashboard / profile completion
```

Form fields: Full Name, Email, Avatar (ImageBB upload flow), Blood Group, District, Upazila, Password, Confirm Password। Avatar upload auth/profile API contract অনুযায়ী; API key browser-এ নয়।

- Password confirmation client-side convenience; server-side auth validation authoritative।
- District/upazila backend reference API থেকে dependent select।
- Duplicate email, weak password, upload failure, profile-create retry state দেখাবে।
- Role field form-এ থাকবে না।

## 4. Login/logout

- Email/password login।
- Success হলে internal callback route validate করে redirect।
- Failed login generic safe message; account enumeration detail নয়।
- Logout Better Auth client-এর official sign-out action; query cache clear এবং protected UI reset।
- Reload-এর পর session restore; userকে অকারণে আবার login করতে বলবে না।

## 5. Protected dashboard

Dashboard layout client auth gate ব্যবহার করবে:
1. Session loading → neutral loading screen।
2. No session → `/login?callbackUrl=...`।
3. Session exists → current profile/role/status fetch।
4. Blocked/missing profile → safe restricted state।
5. Role অনুযায়ী route access ও sidebar render।

JWT retrieval ও Authorization header API wrapper-এর দায়িত্ব। Token state memory-only; refresh-এর পর Better Auth session থেকে official method-এ পুনরায় retrieve হবে।

## 6. Security

- Client role দিয়ে authorization enforce করা যাবে না।
- API 401 → session revalidate/login; 403 → forbidden UI।
- CSRF/cookie policy backend-এর Better Auth configuration অনুযায়ী।
- Password, token, auth response raw object log করবে না।
- OAuth/social login নেই; assignment-এ দরকার নেই।

**পরের ফাইল:** `06-API-CLIENT-AND-DATA-FLOW.md`।
