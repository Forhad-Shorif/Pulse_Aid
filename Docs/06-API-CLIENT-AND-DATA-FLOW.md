# 06 — Typed API Client, Query Cache ও Data Flow

## 1. API base

Backend contract:
- Auth: `/api/auth/*`
- Business API: `/api/v1/*`
- Base env: `NEXT_PUBLIC_API_BASE_URL`
- API client prefix: `/api/v1`

`src/lib/api/client.ts` একমাত্র HTTP wrapper। Feature component-এ raw `fetch` ছড়াবে না।

## 2. API client responsibilities

- Base URL ও `/api/v1` prefix যোগ।
- JSON request/response parse।
- Better Auth client থেকে current JWT/session token official API-তে retrieve করে `Authorization: Bearer` যোগ।
- Cookie প্রয়োজন হলে `credentials: include`।
- `AbortSignal` support।
- Backend error envelope normalize।
- Network, timeout, 401, 403, 404, 409, 422, 429, 5xx আলাদা mapping।
- Request/response secret log নয়।

## 3. Backend response contract

Backend standard envelope অনুসরণ করবে। Frontend typed shape:

```ts
type ApiSuccess<T> = {
  success: true;
  data: T;
  meta?: { page?: number; limit?: number; total?: number; nextCursor?: string | null };
};

type ApiFailure = {
  success: false;
  error: { code: string; message: string; details?: unknown };
};
```

Backend-এর actual envelope-এ field naming সামান্য ভিন্ন হলে API adapter-এ একবার map করবে; feature component-এ আলাদা parsing নয়।

## 4. Feature data ownership

| Feature | Backend endpoint family |
|---|---|
| Profile | `/users/me/*` |
| Avatar | `/uploads/avatar` |
| Donor search | `/donors/search` |
| Availability | `/availability/*` |
| Requests | `/requests/*` |
| Donations | `/donations/*` |
| Camps | `/blood-camps/*` |
| Notices | `/announcements/*` |
| Messages | `/messages/*` |
| Reports | `/reports/*` |
| Funding | `/fundings/*`, `/payments/*` |
| Dashboard | `/analytics/*` |
| Locations | `/locations/*` |
| Reviews | `/reviews/*` |
| Contact | `/contact-messages` |

## 5. TanStack Query convention

- Query keys centralized per feature: `['requests', filters]`, `['profile', 'me']`।
- Filter/page changes query key update করবে।
- Mutation success-এ exact related query invalidate; full cache clear নয়।
- Sensitive private query logout-এ clear।
- `staleTime` feature অনুযায়ী; donor availability/request status খুব দীর্ঘ cache নয়।
- `retry` শুধু safe idempotent GET-এ; payment/create/report mutation auto-retry নয়।

## 6. Pagination/filter

- Backend page/cursor contract অনুযায়ী একটিই strategy feature-এ ব্যবহার।
- Search filter allow-list field-এ পাঠাবে।
- Client arbitrary Mongo field, sort key বা pipeline পাঠাতে পারবে না।
- Empty filter default state-এ donor search submit করবে না।
- Debounce শুধু free-text search; select filter submit/apply behavior design অনুযায়ী।

## 7. DTO discipline

MongoDB document frontend-এ expose হবে না। Backend DTO-তে `ObjectId` string, safe fields only। Frontend `createdAt`/`updatedAt` display করতে পারে, কিন্তু এগুলো edit form input নয়।

**পরের ফাইল:** `07-SHARED-LAYOUT-AND-NAVIGATION.md`।


## 6. No duplicate state

- TanStack Query-তে server response/cache থাকবে।
- Form input RHF-এ থাকবে।
- `useState` শুধু temporary UI state-এর জন্য।
- Query data-কে `useEffect` দিয়ে local state-এ copy করবে না।
- API call-এর জন্য আলাদা hook শুধু একাধিক component-এ reuse বা জটিলতা কমালে তৈরি করবে; otherwise page/feature component সরাসরি query/mutation ব্যবহার করবে।
- API client এক জায়গায়; feature অনুযায়ী ছোট request function। অকারণে service/factory/repository layer নয়।
