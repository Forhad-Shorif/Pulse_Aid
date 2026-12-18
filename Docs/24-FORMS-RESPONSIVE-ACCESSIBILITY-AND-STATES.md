# 24 — Forms, Responsive Rules, Accessibility ও UI States

## 1. Form standard

সব form:
- React Hook Form + Zod।
- Label, required indicator, helper, inline error।
- Submit pending state + duplicate submission guard।
- Server validation error field mapping।
- Preserve values on network failure।
- Success হলে relevant query invalidate।
- Cancel behavior explicit।

## 2. State and function limits

- RHF form values ও validation handle করবে; form field-এর জন্য আলাদা `useState` নয়।
- Zod schema একবার define হবে এবং RHF resolver-এ reuse হবে।
- API pending/error/success TanStack Query mutation থেকে; duplicate custom status state নয়।
- Local state কেবল UI-only toggle/dialog/tab/draft-এর জন্য।
- Form helper বা custom hook কেবল বাস্তবে একাধিক form-এ reuse হলে। প্রতিটি field-এর জন্য wrapper/helper নয়।
- একই submit/format/validation logic duplicate করবে না; তবে premature generic form engine তৈরি করবে না।

## 3. Date/time

User input Asia/Dhaka local time। API ISO UTC। `Date` parse/format helper এক জায়গায়; raw timezone conversion component-এ নয়। Date-only fields timezone shift করবে না।

## 4. Responsive rules

- Mobile-first; 320px থেকে no horizontal page overflow।
- Tablet/desktop grid breakpoint consistent।
- Touch target minimum 44×44px।
- Sidebar drawer on mobile।
- Table → card/stacked row at narrow width।
- Dialog on small viewport → full-width/bottom-sheet style।
- Text zoom 200% ও long Bangla/English text test।

## 5. Accessibility

- Semantic headings, landmarks, form labels।
- Keyboard navigation; visible focus।
- Modal focus trap + return focus।
- `aria-live` for async success/error।
- Status icon + text; color-only status নয়।
- Reduced-motion preference।
- Contrast WCAG AA target।

## 6. Shared states

| State | UI |
|---|---|
| Loading | Skeleton/spinner with stable layout |
| Empty | Helpful text + relevant action |
| Error | Human-readable message + retry |
| Forbidden | Permission explanation |
| Not found | Safe 404 state |
| Conflict | Refresh/retry instruction |
| Offline/network | Preserve form state |
| Success | Toast + updated content |

## 7. Motion

Framer Motion only subtle entrance/expand transitions; no animation blocking form or navigation। `prefers-reduced-motion` honor করবে।

**পরের ফাইল:** `25-TESTING-DEPLOYMENT-AND-QUALITY-GATES.md`।
