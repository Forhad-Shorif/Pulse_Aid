// Stable anonymous visitor id stored in localStorage for guest review likes.

const STORAGE_KEY = "pulseaid_review_visitor_id";
let fallbackId = "";

// Builds a random browser-safe id without requiring extra dependencies.
function createVisitorId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `guest-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

// Reads the saved guest id or creates one once per browser session/storage.
export function getReviewVisitorId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(STORAGE_KEY);
    if (existing) return existing;
    const created = createVisitorId();
    window.localStorage.setItem(STORAGE_KEY, created);
    return created;
  } catch {
    if (!fallbackId) fallbackId = createVisitorId();
    return fallbackId;
  }
}
