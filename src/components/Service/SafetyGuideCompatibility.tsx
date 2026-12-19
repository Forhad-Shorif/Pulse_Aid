"use client";

import { useState } from "react";

import {
  BLOOD_GROUPS,
  CAN_DONATE_TO,
  CAN_RECEIVE_FROM,
  formatCompatibilityGroups,
} from "@/lib/constants/blood";
import type { BloodGroup } from "@/lib/types/blood-group";

const GROUP_LABELS: Record<BloodGroup, string> = {
  "O+": "O+ (Common Donor)",
  "O-": "O- (Universal Donor)",
  "A+": "A+",
  "A-": "A-",
  "B+": "B+",
  "B-": "B-",
  "AB+": "AB+ (Universal Recipient)",
  "AB-": "AB-",
};

// What: compact compatibility select used inside the Services & Safety Guide.
// Why: mirrors the Figma guide's blood-group dropdown without duplicating the
// compatibility matrix on the safety page.
// How: holds the selected group in local state and renders the shared
// CAN_DONATE_TO / CAN_RECEIVE_FROM values in two summary boxes.
export function SafetyGuideCompatibility() {
  const [selected, setSelected] = useState<BloodGroup>("O+");

  return (
    <>
      <div className="flex flex-col gap-4 border-b border-outline-variant pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Blood Compatibility Guide
          </h2>
          <p className="mt-0.5 text-sm text-on-surface-variant">
            Select a blood group to see who it can donate to and receive from.
          </p>
        </div>
        <select
          aria-label="Select blood group"
          value={selected}
          onChange={(event) => setSelected(event.target.value as BloodGroup)}
          className="h-11 rounded-xl border border-outline-variant bg-surface-lowest px-4 font-mono text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        >
          {BLOOD_GROUPS.map((group) => (
            <option key={group} value={group}>
              {GROUP_LABELS[group]}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5 rounded-xl border border-outline-variant bg-surface-low p-5">
          <span className="text-xs font-semibold text-on-surface-variant">
            Can Donate Blood To
          </span>
          <span className="font-mono text-base font-semibold text-primary">
            {formatCompatibilityGroups(CAN_DONATE_TO[selected])}
          </span>
        </div>
        <div className="flex flex-col gap-1.5 rounded-xl border border-outline-variant bg-surface-low p-5">
          <span className="text-xs font-semibold text-on-surface-variant">
            Can Receive Blood From
          </span>
          <span className="font-mono text-base font-semibold text-success">
            {formatCompatibilityGroups(CAN_RECEIVE_FROM[selected])}
          </span>
        </div>
      </div>
    </>
  );
}
