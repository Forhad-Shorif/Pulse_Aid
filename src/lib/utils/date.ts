// Shared date/time formatting helpers for public request + availability pages.
// Backend values may be date-only, `HH:mm`, 12-hour strings, or full ISO
// timestamps, so every formatter normalizes defensively and falls back safely.

// Parses a `YYYY-MM-DD` date as UTC midnight so timezone shifts never move the
// calendar day, and parses full timestamps through the regular Date constructor.
function parseDateValue(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnly) {
    const date = new Date(
      Date.UTC(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3])),
    );
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isDateOnly(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value.trim());
}

// What: formats a backend date value (date-only or ISO) as "18 Dec 2026".
// Why: public request, availability and funding tables need identical dates.
// How: date-only values stay in UTC, timestamps convert to Asia/Dhaka.
export function formatDateValue(
  value?: string | null,
  fallback = "Date not set",
): string {
  if (!value) return fallback;
  const date = parseDateValue(value);
  if (!date) return value;

  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: isDateOnly(value) ? "UTC" : "Asia/Dhaka",
    }).format(date);
  } catch {
    return value;
  }
}

// What: formats schedule times as "10:30 AM".
// Why: backend may store "10:30", "10:30:00", "10:30 AM", or an ISO instant.
// How: converts plain 24-hour values or ISO timestamps, otherwise keeps text.
export function formatTimeValue(
  value?: string | null,
  fallback = "Time not set",
): string {
  if (!value) return fallback;
  const raw = value.trim();

  const plainTime = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(raw);
  if (plainTime) {
    const hours = Number(plainTime[1]);
    const minutes = Number(plainTime[2]);
    if (hours <= 23 && minutes <= 59) {
      const suffix = hours >= 12 ? "PM" : "AM";
      const hour12 = hours % 12 === 0 ? 12 : hours % 12;
      return `${String(hour12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${suffix}`;
    }
  }

  if (raw.includes("T")) {
    const date = new Date(raw);
    if (!Number.isNaN(date.getTime())) {
      try {
        return new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
          timeZone: "Asia/Dhaka",
        }).format(date);
      } catch {
        return raw;
      }
    }
  }

  return raw;
}

// Returns today's Bangladesh calendar date key (`YYYY-MM-DD`) for comparing
// date-only request schedules without server/client timezone drift.
function dhakaDateKey(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Dhaka",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

// What: derives a human urgency chip from the requested donation date.
// Why: backend request DTO has no explicit urgency field, but patients and
// donors need a quick sense of how soon the request is scheduled.
// How: compares the date against today/tomorrow in Asia/Dhaka.
export function getRequestUrgency(donationDate?: string | null): {
  label: string;
  tone: "urgent" | "soon" | "normal";
} {
  if (!donationDate) return { label: "Pending Donor", tone: "normal" };

  const target = parseDateValue(donationDate);
  if (!target) return { label: "Pending Donor", tone: "normal" };

  const targetKey = isDateOnly(donationDate)
    ? donationDate.trim()
    : dhakaDateKey(target);
  const now = new Date();
  const todayKey = dhakaDateKey(now);
  const tomorrowKey = dhakaDateKey(new Date(now.getTime() + 24 * 60 * 60 * 1000));

  if (targetKey === todayKey) return { label: "Needed Today", tone: "urgent" };
  if (targetKey === tomorrowKey) return { label: "Within 24h", tone: "soon" };
  if (targetKey < todayKey) return { label: "Urgent", tone: "urgent" };
  return { label: "Scheduled", tone: "normal" };
}
