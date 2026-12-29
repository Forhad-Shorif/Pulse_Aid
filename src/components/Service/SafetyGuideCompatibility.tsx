"use client";

import { useState } from "react";

import {
  BLOOD_GROUPS,
  CAN_DONATE_TO,
  CAN_RECEIVE_FROM,
  formatCompatibilityGroups,
} from "@/lib/constants/blood";
import type { BloodGroup } from "@/lib/types/blood-group";
import { cn } from "@/lib/utils";

// What: compact compatibility picker used inside the Services & Safety Guide.
// Why: tap-friendly blood-group chips work better than a small dropdown on
// mobile while keeping the shared compatibility data as the single source.
// How: holds the selected group in local state and renders the shared
// CAN_DONATE_TO / CAN_RECEIVE_FROM values in two summary boxes.
export function SafetyGuideCompatibility() {
  const [selected, setSelected] = useState<BloodGroup>("O+");

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-outline-variant pb-3 sm:gap-4 sm:pb-4">
        <div>
          <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Blood Compatibility Guide
          </h2>
          <p className="mt-0.5 text-xs text-on-surface-variant sm:text-sm">
            Select a blood group to see who it can donate to and receive from.
          </p>
        </div>
        <div
          role="radiogroup"
          aria-label="Select blood group"
          className="grid grid-cols-4 gap-1.5 sm:grid-cols-8 sm:gap-2"
        >
          {BLOOD_GROUPS.map((group) => {
            const active = selected === group;
            return (
              <button
                key={group}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelected(group)}
                className={cn(
                  "min-h-9 rounded-lg border py-2 font-mono text-xs font-semibold transition-colors sm:rounded-xl sm:text-sm",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-outline-variant bg-surface-low text-foreground hover:border-primary/50",
                )}
              >
                {group}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5 sm:gap-1.5 sm:p-5">
          <span className="text-[11px] font-semibold text-on-surface-variant sm:text-xs">
            Can Donate Blood To
          </span>
          <span className="font-mono text-sm font-semibold text-primary sm:text-base">
            {formatCompatibilityGroups(CAN_DONATE_TO[selected])}
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5 sm:gap-1.5 sm:p-5">
          <span className="text-[11px] font-semibold text-on-surface-variant sm:text-xs">
            Can Receive Blood From
          </span>
          <span className="font-mono text-sm font-semibold text-success sm:text-base">
            {formatCompatibilityGroups(CAN_RECEIVE_FROM[selected])}
          </span>
        </div>
      </div>
    </>
  );
}
