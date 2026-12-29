"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardCheck, Info, Search } from "lucide-react";
import { useState } from "react";

import {
  BLOOD_GROUPS,
  CAN_DONATE_TO,
  CAN_RECEIVE_FROM,
  formatCompatibilityGroups,
} from "@/lib/constants/blood";
import type { BloodGroup } from "@/lib/types/blood-group";

const inputClass =
  "h-9 w-full min-w-0 rounded-lg border border-outline-variant bg-surface-lowest px-2 font-mono text-xs text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 md:h-10 md:px-2.5 md:text-sm";

// What: interactive blood compatibility selector + informational eligibility check.
// Why: mirrors the Figma home section while keeping medical guidance non-definitive.
// How: local state picks a blood group and shows red-cell compatibility; the
// eligibility form only displays general guidance and always refers users to
// hospital screening for the final decision.
export function CompatibilityChecker() {
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup>("O+");
  const [age, setAge] = useState("25");
  const [weight, setWeight] = useState("62");
  const [daysSinceLast, setDaysSinceLast] = useState("120");
  const [checkResult, setCheckResult] = useState<{
    tone: "ok" | "caution";
    text: string;
  } | null>(null);

  function handleEligibilityCheck(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const ageNumber = Number(age);
    const weightNumber = Number(weight);
    const daysNumber = Number(daysSinceLast);

    if (
      !Number.isFinite(ageNumber) ||
      !Number.isFinite(weightNumber) ||
      !Number.isFinite(daysNumber) ||
      ageNumber <= 0 ||
      weightNumber <= 0 ||
      daysNumber < 0
    ) {
      setCheckResult({
        tone: "caution",
        text: "Please enter valid numbers before checking general guidance.",
      });
      return;
    }

    const withinCommonRanges =
      ageNumber >= 18 && ageNumber <= 60 && weightNumber >= 50 && daysNumber >= 90;

    setCheckResult(
      withinCommonRanges
        ? {
            tone: "ok",
            text: "Your entries fall within common voluntary donor guidance. Final eligibility is always confirmed by the hospital blood bank screening.",
          }
        : {
            tone: "caution",
            text: "One or more entries are outside common voluntary donor guidance. Please speak with a qualified healthcare professional or hospital blood bank before donating.",
          },
    );
  }

  return (
    <section
      id="compatibility"
      className="border-y border-outline-variant bg-surface-low dark:bg-surface-low/60"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-5 px-4 py-6 sm:px-6 sm:py-8 md:gap-8 md:py-10 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-3 md:gap-4 lg:col-span-5">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground md:text-[32px] md:leading-10">
            Check blood compatibility before you donate
          </h2>
          <p className="text-[13px] leading-relaxed text-on-surface-variant sm:text-sm md:text-base">
            Select your blood group to instantly see which patients you can help
            and which donors can support you in an emergency.
          </p>

          {/* Informational eligibility check */}
          <div className="flex flex-col gap-2.5 rounded-xl border border-outline-variant bg-surface-lowest p-3 md:gap-3 md:p-5">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="size-4 text-primary md:size-5" aria-hidden="true" />
              <h3 className="font-heading text-sm font-semibold text-foreground md:text-base">
                Can I Donate Today? (30s Check)
              </h3>
            </div>

            <form
              onSubmit={handleEligibilityCheck}
              className="grid grid-cols-3 gap-2 pt-0.5 md:gap-3 md:pt-1"
            >
              <label className="flex min-w-0 flex-col gap-1 md:gap-1.5">
                <span className="text-[10px] leading-tight font-semibold text-on-surface-variant md:text-[11px]">
                  Age (yrs)
                </span>
                <input
                  type="number"
                  min={10}
                  max={90}
                  required
                  value={age}
                  onChange={(event) => setAge(event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="flex min-w-0 flex-col gap-1 md:gap-1.5">
                <span className="text-[10px] leading-tight font-semibold text-on-surface-variant md:text-[11px]">
                  Weight (kg)
                </span>
                <input
                  type="number"
                  min={20}
                  max={200}
                  required
                  value={weight}
                  onChange={(event) => setWeight(event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="flex min-w-0 flex-col gap-1 md:gap-1.5">
                <span className="text-[10px] leading-tight font-semibold text-on-surface-variant md:text-[11px]">
                  Days Since Last
                </span>
                <input
                  type="number"
                  min={0}
                  max={999}
                  required
                  value={daysSinceLast}
                  onChange={(event) => setDaysSinceLast(event.target.value)}
                  className={inputClass}
                />
              </label>
              <button
                type="submit"
                className="col-span-3 mt-0.5 inline-flex h-9 w-full items-center justify-center rounded-lg border border-outline-variant bg-surface-low px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-surface-container md:mt-1 md:h-10 md:px-4 md:text-sm"
              >
                Check General Guidance
              </button>
            </form>

            <div className="min-h-0 md:min-h-[6.5rem] lg:min-h-[5.5rem]">
              {checkResult ? (
                <div
                  role="status"
                  aria-live="polite"
                  className={
                    checkResult.tone === "ok"
                      ? "flex items-start gap-2 rounded-lg bg-success-container p-2.5 text-[11px] leading-relaxed text-on-success-container md:p-3 md:text-xs"
                      : "flex items-start gap-2 rounded-lg bg-warning-container p-2.5 text-[11px] leading-relaxed text-on-warning-container md:p-3 md:text-xs"
                  }
                >
                  {checkResult.tone === "ok" ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{checkResult.text}</span>
                </div>
              ) : (
                <div className="flex items-start gap-2 rounded-lg border border-dashed border-outline-variant bg-surface-low/60 p-2.5 text-[11px] leading-relaxed text-on-surface-variant md:p-3 md:text-xs">
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>
                    Enter your age, weight and last donation gap, then press
                    Check General Guidance to see the general range note here.
                  </span>
                </div>
              )}
            </div>

            <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-on-surface-variant md:text-[11px]">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Informational only — this is not medical clearance. Hospital blood
              bank screening decides final eligibility.
            </p>
          </div>
        </div>

        {/* Compatibility matrix card */}
        <div className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-3.5 md:gap-6 md:rounded-2xl md:p-7 lg:col-span-7">
          <div className="flex flex-col gap-4 md:gap-5">
            <div>
              <p className="mb-2 text-[11px] font-semibold text-on-surface-variant md:mb-3 md:text-xs">
                Select blood group
              </p>
              <div
                role="radiogroup"
                aria-label="Blood group compatibility selector"
                className="grid grid-cols-4 gap-1.5 sm:grid-cols-8 sm:gap-2"
              >
                {BLOOD_GROUPS.map((group) => {
                  const active = selectedGroup === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedGroup(group)}
                      className={
                        active
                          ? "rounded-lg border border-primary bg-primary py-2 font-mono text-xs font-semibold text-primary-foreground transition-colors sm:py-2.5 sm:text-sm"
                          : "rounded-lg border border-outline-variant py-2 font-mono text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-surface-low sm:py-2.5 sm:text-sm"
                      }
                    >
                      {group}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 border-t border-outline-variant pt-4 md:gap-4 md:pt-5">
              <div className="rounded-lg bg-surface-low p-3 md:p-4">
                <p className="mb-1 text-[11px] font-semibold text-on-surface-variant md:mb-1.5 md:text-xs">
                  Can Donate To
                </p>
                <p className="font-mono text-sm font-semibold text-primary md:text-base">
                  {formatCompatibilityGroups(CAN_DONATE_TO[selectedGroup])}
                </p>
              </div>
              <div className="rounded-lg bg-surface-low p-3 md:p-4">
                <p className="mb-1 text-[11px] font-semibold text-on-surface-variant md:mb-1.5 md:text-xs">
                  Can Receive From
                </p>
                <p className="font-mono text-sm font-semibold text-info md:text-base">
                  {formatCompatibilityGroups(CAN_RECEIVE_FROM[selectedGroup])}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-outline-variant pt-4 md:gap-4 md:pt-5">
            <div className="grid grid-cols-3 gap-2 md:gap-2.5">
              <div className="flex flex-col gap-0.5 rounded-lg border border-outline-variant bg-surface-lowest p-2.5 md:p-3">
                <span className="font-mono text-xs font-semibold text-primary md:text-sm">
                  1 Unit
                </span>
                <span className="text-[10px] leading-snug text-on-surface-variant md:text-xs">
                  Can help up to 3 patients
                </span>
              </div>
              <div className="flex flex-col gap-0.5 rounded-lg border border-outline-variant bg-surface-lowest p-2.5 md:p-3">
                <span className="font-mono text-xs font-semibold text-foreground md:text-sm">
                  90 Days
                </span>
                <span className="text-[10px] leading-snug text-on-surface-variant md:text-xs">
                  Common recovery interval
                </span>
              </div>
              <div className="flex flex-col gap-0.5 rounded-lg border border-outline-variant bg-surface-lowest p-2.5 md:p-3">
                <span className="font-mono text-xs font-semibold text-info md:text-sm">
                  8–10 min
                </span>
                <span className="text-[10px] leading-snug text-on-surface-variant md:text-xs">
                  Typical blood draw time
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-outline-variant bg-surface-low px-2.5 py-1 text-[11px] font-medium text-foreground">
                  <strong className="font-mono text-primary">O-</strong> Universal Donor
                </span>
                <span className="rounded-full border border-outline-variant bg-surface-low px-2.5 py-1 text-[11px] font-medium text-foreground">
                  <strong className="font-mono text-info">AB+</strong> Universal Recipient
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/blood-compatibility"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Full Chart
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/search-donors"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <Search className="size-3.5" aria-hidden="true" />
                  Find Donors
                </Link>
              </div>
            </div>
          </div>

          {/* Simple prep notes keep the right card taller and useful */}
          <div className="rounded-xl border border-outline-variant bg-surface-low p-3 md:p-4">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="size-4 text-primary" aria-hidden="true" />
              <h3 className="text-xs font-semibold text-foreground md:text-sm">
                Before you donate
              </h3>
            </div>
            <ul className="mt-1.5 grid grid-cols-1 gap-1 text-[11px] leading-relaxed text-on-surface-variant sm:mt-2 sm:grid-cols-3 sm:gap-1.5 sm:text-xs">
              <li>Eat a light meal and drink water</li>
              <li>Carry a photo ID if possible</li>
              <li>Rest 10 minutes after donating</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
