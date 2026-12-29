"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, Search, Siren } from "lucide-react";

import { BLOOD_GROUPS } from "@/lib/constants/blood";
import { DISTRICTS, getDistrictByName } from "@/lib/constants/districts";

const selectClass =
  "h-9 w-full min-w-0 rounded-lg border border-outline-variant bg-surface-lowest px-2 text-xs text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 sm:h-10 sm:px-2.5 md:h-11 md:px-3 md:text-sm";

const DEFAULT_DISTRICT_ID = getDistrictByName("Dhaka")?.id ?? "";

// What: quick emergency donor search shown under the home hero.
// Why: lets visitors jump directly into donor search with blood group + district.
// How: submits validated HTML selects as query params to `/search-donors`;
// results are only fetched on the search page, never on home load.
export function QuickSearch() {
  const router = useRouter();
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [district, setDistrict] = useState(DEFAULT_DISTRICT_ID);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = new URLSearchParams({
      bloodGroup,
      district,
    }).toString();
    router.push(`/search-donors?${query}`);
  }

  return (
    <section
      aria-label="Quick donor search"
      className="border-b border-outline-variant bg-surface-low dark:bg-surface-low/60"
    >
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 sm:py-4">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-2 items-end gap-2.5 rounded-xl border border-outline-variant bg-surface-lowest p-3 shadow-sm sm:gap-3 sm:p-4 md:grid-cols-12 md:gap-4 md:p-5"
        >
          <div className="col-span-2 flex flex-col gap-0.5 sm:gap-1 md:col-span-4">
            <p className="flex items-center gap-1.5 font-heading text-xs font-semibold text-foreground sm:text-sm">
              <Siren className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
              Need blood urgently?
            </p>
            <p className="text-[11px] leading-snug text-on-surface-variant sm:text-xs sm:leading-relaxed">
              Pick a blood group and district to find nearby donors.
            </p>
          </div>

          <label className="flex min-w-0 flex-col gap-1 sm:gap-1.5 md:col-span-3">
            <span className="text-[11px] font-semibold text-foreground sm:text-xs">
              Blood Group
            </span>
            <select
              value={bloodGroup}
              onChange={(event) => setBloodGroup(event.target.value)}
              className={`${selectClass} font-mono`}
            >
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-w-0 flex-col gap-1 sm:gap-1.5 md:col-span-3">
            <span className="text-[11px] font-semibold text-foreground sm:text-xs">
              District
            </span>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-on-surface-variant md:left-3 md:size-4"
                aria-hidden="true"
              />
              <select
                value={district}
                onChange={(event) => setDistrict(event.target.value)}
                className={`${selectClass} pl-7 md:pl-9`}
              >
                {DISTRICTS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <div className="col-span-2 md:col-span-2">
            <button
              type="submit"
              className="pulse-btn inline-flex h-9 w-full items-center justify-center gap-1.5 text-xs font-semibold sm:h-10 md:h-11 md:gap-2 md:text-sm"
            >
              <Search className="size-3.5 sm:size-4" aria-hidden="true" />
              Find Now
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
