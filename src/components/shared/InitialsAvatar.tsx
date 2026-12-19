import { getInitials } from "@/lib/constants/roles";
import { cn } from "@/lib/utils";

const SIZE_CLASS = {
  sm: "size-8 text-[11px]",
  md: "size-10 text-xs",
  lg: "size-14 text-sm",
  xl: "size-16 text-base",
} as const;

const TONES = [
  "bg-primary/12 text-primary",
  "bg-info-container text-on-info-container",
  "bg-success-container text-on-success-container",
  "bg-warning-container text-on-warning-container",
] as const;

// Picks a stable soft tint from the name so each donor stays recognizable
// without loading remote profile photos.
function toneFor(name: string): string {
  let sum = 0;
  for (const char of name) sum += char.charCodeAt(0);
  return TONES[sum % TONES.length];
}

// What: token-based initials avatar for public donor/funding rows.
// Why: avoids broken remote Figma image URLs and adapts to light/dark tokens.
// How: renders the first two initials inside a tinted circular badge; the
// adjacent text always carries the full name for screen readers.
export function InitialsAvatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: keyof typeof SIZE_CLASS;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full border border-outline-variant font-heading font-bold",
        SIZE_CLASS[size],
        toneFor(name || "PulseAid"),
        className,
      )}
    >
      {getInitials(name || "PulseAid")}
    </span>
  );
}
