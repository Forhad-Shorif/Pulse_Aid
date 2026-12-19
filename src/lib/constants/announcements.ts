// Shared announcement taxonomy used by the volunteer notice editor and the
// donor read-only notice feed so both render identical categories/priorities.

export const ANNOUNCEMENT_CATEGORIES = [
  { value: "emergency_alert", label: "Emergency Alert" },
  { value: "safety_guideline", label: "Safety Guideline" },
  { value: "hospital_notice", label: "Hospital Notice" },
  { value: "general_update", label: "General Update" },
] as const;

export const ANNOUNCEMENT_PRIORITIES = [
  { value: "high", label: "High Priority" },
  { value: "normal", label: "Normal" },
] as const;

const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  ANNOUNCEMENT_CATEGORIES.map((item) => [item.value, item.label]),
);

// Converts backend/display values (spaces, hyphens, casing) to a readable label.
export function announcementCategoryLabel(value: string): string {
  return (
    CATEGORY_LABELS[value.trim().toLowerCase().replace(/[\s-]+/g, "_")] ||
    value.replace(/[_-]+/g, " ") ||
    "Notice"
  );
}
