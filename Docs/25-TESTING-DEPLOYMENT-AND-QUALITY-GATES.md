# 25 — Testing, Deployment, Environment ও Quality Gates

## 1. Test layers

- Unit: Zod schemas, formatters, date helpers, route guards।
- Component: forms, modal, tables, empty/loading/error states।
- Integration: API client response/error mapping, query invalidation।
- E2E: register/login/logout, donor request create/edit, search submit, accept conflict, role dashboard access, admin block/role update, volunteer status update, payment verified state rendering।
- Visual responsive: mobile/tablet/desktop screenshots vs Stitch reference।

## 2. Critical test cases

- Guest cannot access private detail/action।
- Blocked user cannot mutate protected resource।
- Donor sees own requests/donations only।
- Volunteer has status-only request action।
- Admin has user management; last-admin guard message।
- Donor search initial load has no result query।
- Contact details only with consent।
- Payment return URL alone does not show paid।
- Logout clears private query cache।
- Browser refresh restores valid session।

## 3. Deployment

- Separate frontend/backend deployment; backend CORS exact frontend origin।
- HTTPS only production।
- `NEXT_PUBLIC_API_BASE_URL` production backend origin।
- No backend secret in frontend environment।
- Configure correct auth trusted origins/cookie domain across actual deployment domains; verify cross-origin login and refresh in production browser.
- Direct URL reload on every nested route works.
- Production build + typecheck + lint + E2E smoke test।
- Error page must not expose stack or raw backend response।

## 4. Performance

- `next/image` for local/remote images with allow-list।
- Server Components for static/public content।
- Dynamic import charts/modals only if bundle warrants।
- Query pagination; no unbounded lists।
- Avoid duplicate fetches and waterfall requests.
- Cache static guide/location reference data safely.
- No premature Redis/service worker/complex state layer.

## 5. Assignment acceptance

- README: project name, purpose, live URL, features, packages.
- Minimum meaningful commits: client 20, server 12 (track separately).
- Both repositories and live URLs available.
- No CORS/404/504; reload works; auth persists.
- Admin credentials submitted securely per assignment; never commit credentials.

## 6. Release gate

- [ ] All 42 Stitch screens mapped; chatbot UI matches approved Stitch screens.
- [ ] Role-specific navigation and API behavior verified.
- [ ] All forms have loading/error/success state.
- [ ] Mobile responsive QA.
- [ ] Production env/cookie/CORS validated.
- [ ] No secrets, PII, or auth tokens in logs/client storage.
- [ ] Backend contract version aligned with backend docs.
