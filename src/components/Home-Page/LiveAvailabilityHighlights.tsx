import { BadgeCheck, PhoneCall, Radio } from "lucide-react";

// What: three plain-language highlights for the live donor availability flow.
// Why: visitors should instantly get that these are real, contactable people
// ready to donate right now — not another blood request feed.
// How: shared responsive strip reused on the home CTA, listing header and post.
const HIGHLIGHTS = [
  {
    icon: Radio,
    title: "Ready right now",
    description:
      "Real donors who posted an active availability window — not old requests.",
    iconClass: "bg-success-container text-success",
  },
  {
    icon: PhoneCall,
    title: "Talk directly",
    description:
      "Phone/WhatsApp and email are right on the post. No waiting for a request to be accepted.",
    iconClass: "bg-primary/10 text-primary",
  },
  {
    icon: BadgeCheck,
    title: "Verified & willing",
    description:
      "Only active PulseAid donors who chose to share their contact details show up here.",
    iconClass: "bg-primary/10 text-primary",
  },
] as const;

export function LiveAvailabilityHighlights({
  className = "",
}: {
  className?: string;
}) {
  return (
    <ul
      aria-label="Why these donors are ready to help"
      className={`grid grid-cols-1 gap-3 sm:grid-cols-3 ${className}`}
    >
      {HIGHLIGHTS.map((item) => {
        const Icon = item.icon;
        return (
          <li
            key={item.title}
            className="flex items-start gap-3 rounded-xl border border-outline-variant bg-surface-low p-3.5"
          >
            <span
              className={`grid size-9 shrink-0 place-items-center rounded-lg ${item.iconClass}`}
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-sm font-semibold text-foreground">
                {item.title}
              </span>
              <span className="text-xs leading-relaxed text-on-surface-variant">
                {item.description}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
