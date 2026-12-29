import type { Metadata } from "next";
import Link from "next/link";
import { FlaskConical, Search } from "lucide-react";

import { CompatibilityCheckerPanel } from "@/components/Service/CompatibilityCheckerPanel";
import {
  BLOOD_GROUP_GUIDE,
  CAN_DONATE_TO,
  CAN_RECEIVE_FROM,
  formatCompatibilityGroups,
  MATRIX_BLOOD_GROUPS,
} from "@/lib/constants/blood";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Blood Compatibility Guide",
  description:
    "Check ABO and Rh blood group compatibility for red blood cell donation and transfusion, with a complete 8-group reference matrix.",
};

// What: public reference page for ABO/Rh red-cell compatibility.
// Why: patients, donors, and volunteers need one trustworthy lookup while
// searching for compatible donors in an emergency.
// How: renders the interactive checker client component plus a server-rendered
// full 8-group matrix driven by shared constants (no duplicated clinical data).
export default function BloodCompatibilityPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 pb-24 sm:px-6 md:py-14">
      {/* Page header */}
      <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div className="flex max-w-3xl flex-col gap-3">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1 text-xs font-semibold text-primary">
            <FlaskConical className="size-4" aria-hidden="true" />
            ABO &amp; Rh Reference
          </span>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl sm:leading-tight">
            Blood compatibility guide
          </h1>
          <p className="text-sm leading-relaxed text-pretty text-on-surface-variant md:text-base">
            Check which blood groups can safely donate to or receive red blood
            cells from each other, and search matching donors in your district.
          </p>
        </div>
        <Link
          href="/search-donors"
          className="pulse-btn inline-flex shrink-0 items-center justify-center gap-2 self-start px-5 py-2.5 text-sm font-semibold md:self-auto"
        >
          <Search className="size-4" aria-hidden="true" />
          Find Matching Donors
        </Link>
      </section>

      <CompatibilityCheckerPanel />

      {/* Complete 8-group compatibility matrix */}
      <section className="w-full overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant px-5 py-4 sm:px-6">
          <h2 className="font-heading text-lg font-bold text-foreground">
            Complete Red Blood Cell Compatibility Matrix
          </h2>
          <span className="text-xs text-on-surface-variant">
            8 ABO/Rh Groups
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="border-b border-outline-variant bg-surface-low">
              <tr className="text-[11px] tracking-wide text-on-surface-variant uppercase">
                <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                  Blood Group
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                  Can Donate To
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                  Can Receive From
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                  Role
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {MATRIX_BLOOD_GROUPS.map((group) => {
                const guide = BLOOD_GROUP_GUIDE[group];
                return (
                  <tr
                    key={group}
                    className="transition-colors hover:bg-surface-low"
                  >
                    <td className="px-5 py-4 font-mono text-sm font-semibold text-primary sm:px-6">
                      {group}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-foreground">
                      {formatCompatibilityGroups(CAN_DONATE_TO[group])}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-foreground">
                      {formatCompatibilityGroups(CAN_RECEIVE_FROM[group])}
                    </td>
                    <td className="px-6 py-4">
                      {guide.roleTone === "muted" ? (
                        <span className="text-xs text-on-surface-variant">
                          {guide.role}
                        </span>
                      ) : (
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                            guide.roleTone === "danger"
                              ? "bg-danger/10 text-danger"
                              : "bg-success-container text-on-success-container",
                          )}
                        >
                          {guide.role}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-xs leading-relaxed text-on-surface-variant">
        This reference is for general education only and does not replace
        hospital blood-bank testing, cross-matching, or clinical judgment.
      </p>
    </div>
  );
}
