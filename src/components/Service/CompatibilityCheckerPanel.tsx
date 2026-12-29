"use client";

import { Info, ShieldCheck } from "lucide-react";
import { useState } from "react";

import {
  BLOOD_GROUP_GUIDE,
  BLOOD_GROUPS,
  CAN_DONATE_TO,
  CAN_RECEIVE_FROM,
  formatCompatibilityGroups,
} from "@/lib/constants/blood";
import type { BloodGroup } from "@/lib/types/blood-group";
import { cn } from "@/lib/utils";

// What: interactive ABO/Rh compatibility checker for the public guide page.
// Why: lets visitors tap a blood group and instantly see red-cell donation and
// reception compatibility with a concise clinical context note.
// How: keeps the selected group in local state and reads the shared reviewed
// compatibility maps; includes a clear hospital cross-match disclaimer.
export function CompatibilityCheckerPanel() {
  const [selected, setSelected] = useState<BloodGroup>("O+");
  const guide = BLOOD_GROUP_GUIDE[selected];

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-lowest p-3.5 sm:gap-6 sm:p-6 md:p-8 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Interactive Compatibility Checker
        </h2>
        <p className="text-xs text-on-surface-variant sm:text-sm">
          Tap any blood group below to inspect donor and recipient compatibility.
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
                "min-h-9 rounded-lg border py-2 font-mono text-xs font-semibold transition-colors sm:rounded-xl sm:py-2.5 sm:text-sm",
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

      <div className="grid grid-cols-1 gap-2.5 sm:gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5 sm:gap-1.5 sm:p-5">
          <span className="text-[11px] font-semibold text-on-surface-variant sm:text-xs">
            Can Donate To
          </span>
          <span className="font-mono text-sm font-semibold text-primary sm:text-base">
            {formatCompatibilityGroups(CAN_DONATE_TO[selected])}
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5 sm:gap-1.5 sm:p-5">
          <span className="text-[11px] font-semibold text-on-surface-variant sm:text-xs">
            Can Receive From
          </span>
          <span className="font-mono text-sm font-semibold text-success sm:text-base">
            {formatCompatibilityGroups(CAN_RECEIVE_FROM[selected])}
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5 sm:gap-1.5 sm:p-5">
          <span className="text-[11px] font-semibold text-on-surface-variant sm:text-xs">
            Clinical Note
          </span>
          <span className="text-xs leading-relaxed text-foreground sm:text-sm">
            {guide.note}
          </span>
        </div>
      </div>

      <p className="flex items-start gap-2 rounded-xl bg-surface-low p-3 text-[11px] leading-relaxed text-on-surface-variant sm:p-3.5 sm:text-xs">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Educational reference only. Final transfusion compatibility always
          depends on hospital blood-bank grouping and cross-matching.
        </span>
      </p>
      <p className="flex flex-wrap items-center gap-1.5 text-[10px] text-on-surface-variant sm:text-[11px]">
        <ShieldCheck className="size-3.5 shrink-0 text-success" aria-hidden="true" />
        Red blood cell compatibility · {guide.role}
      </p>
    </section>
  );
}
