import type { BloodGroup, BloodGroupGuide } from "@/lib/types/blood-group";

// Shared ABO/Rh blood group constants + reviewed red-cell compatibility map.
// Used by the public compatibility checker, request detail compatibility hints,
// and donor availability pages so the clinical matrix lives in one place.

export const BLOOD_GROUPS = [
  "O+",
  "O-",
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
] as const satisfies readonly BloodGroup[];

// Matrix display order pairs each Rh- group with its Rh+ counterpart.
export const MATRIX_BLOOD_GROUPS: BloodGroup[] = [
  "O-",
  "O+",
  "A-",
  "A+",
  "B-",
  "B+",
  "AB-",
  "AB+",
];

export function isBloodGroup(value: unknown): value is BloodGroup {
  return (
    typeof value === "string" &&
    (BLOOD_GROUPS as readonly string[]).includes(value)
  );
}

// Red blood cell donor -> patient compatibility. Final transfusion always
// depends on hospital blood-bank grouping and cross-matching.
export const CAN_DONATE_TO: Record<BloodGroup, BloodGroup[]> = {
  "O-": ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A+", "A-", "AB+", "AB-"],
  "A+": ["A+", "AB+"],
  "B-": ["B+", "B-", "AB+", "AB-"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB+", "AB-"],
  "AB+": ["AB+"],
};

// Inverted index: which donor groups can give red cells to each patient group.
export const CAN_RECEIVE_FROM: Record<BloodGroup, BloodGroup[]> =
  Object.fromEntries(
    BLOOD_GROUPS.map((group) => [
      group,
      BLOOD_GROUPS.filter((donor) => CAN_DONATE_TO[donor].includes(group)),
    ]),
  ) as Record<BloodGroup, BloodGroup[]>;

// Blood-group specific clinical note + role label for the compatibility table.
export const BLOOD_GROUP_GUIDE: Record<BloodGroup, BloodGroupGuide> = {
  "O-": {
    note: "Universal red blood cell donor used in critical trauma emergencies.",
    role: "Universal Donor",
    roleTone: "danger",
  },
  "O+": {
    note: "Most common Rh+ donor group; compatible with all Rh+ recipients.",
    role: "High-Demand Rh+",
    roleTone: "muted",
  },
  "A-": {
    note: "Rare Rh- group; essential for A- and AB- surgical patients.",
    role: "Rare Rh- Group",
    roleTone: "muted",
  },
  "A+": {
    note: "Second most common blood group; always in steady hospital demand.",
    role: "Standard Rh+",
    roleTone: "muted",
  },
  "B-": {
    note: "Rare Rh- group; prioritized in emergency donor alerts.",
    role: "Rare Rh- Group",
    roleTone: "muted",
  },
  "B+": {
    note: "Widely needed across Bangladesh hospitals and thalassemia care.",
    role: "Common in Bangladesh",
    roleTone: "muted",
  },
  "AB-": {
    note: "Rarest ABO/Rh type; critical to keep verified donors on standby.",
    role: "Rarest Group",
    roleTone: "muted",
  },
  "AB+": {
    note: "Universal red cell recipient; plasma is universally compatible.",
    role: "Universal Recipient",
    roleTone: "success",
  },
};

// What: formats a compatibility group list for public guide cards.
// Why: "All 8" and single-group cases read naturally in the UI without
// duplicating conditionals in every component.
// How: returns a universal label for all 8 groups, "<group> only" for one,
// otherwise groups joined in the shared display order.
export function formatCompatibilityGroups(groups: BloodGroup[]): string {
  if (groups.length === BLOOD_GROUPS.length) return "All 8 Blood Groups";
  if (groups.length === 1) return `${groups[0]} only`;
  return BLOOD_GROUPS.filter((group) => groups.includes(group)).join(", ");
}
