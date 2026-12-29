"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Copy,
  FileText,
  Mail,
  MapPin,
  PhoneCall,
  Search,
  UserSearch,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ErrorState,
  LoadingPanel,
} from "@/components/Dashboards/DashboardUi";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import { DistrictSelect, UpazilaSelect } from "@/components/shared/LocationSelects";
import { useApiQuery } from "@/hooks/useApiQuery";
import {
  getPublicAvailability,
  getRegisteredDonors,
} from "@/lib/api/Dashboard_Api";
import {
  BLOOD_GROUPS,
  CAN_RECEIVE_FROM,
  formatCompatibilityGroups,
  isBloodGroup,
} from "@/lib/constants/blood";
import {
  getDistrictById,
  getDistrictByName,
  getDistrictName,
} from "@/lib/constants/districts";
import { getUpazilaName } from "@/lib/constants/upazilas";
import type { PublicAvailabilityPost } from "@/lib/types/availability";
import type { BloodGroup } from "@/lib/types/blood-group";
import type { RegisteredDonor } from "@/lib/types/public-directory";
import { buildAddressText } from "@/lib/utils/address";
import { copyToClipboard } from "@/lib/utils/clipboard";
import { showToast } from "@/lib/utils/toast";
import { cn } from "@/lib/utils";

type SearchMode = "registered" | "availability";

type AppliedSearch = {
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  includeCompatible: boolean;
};

const inputClass =
  "h-10 w-full min-w-0 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-xs text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 sm:px-3 md:h-11 md:rounded-xl md:px-3.5 md:text-sm";

const labelClass =
  "flex min-w-0 flex-col gap-1 text-[11px] font-semibold text-foreground sm:gap-1.5 sm:text-xs";

const DEFAULT_DISTRICT_ID = getDistrictByName("Dhaka")?.id ?? "";

const secondaryBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-surface-low sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm";

// Safe registered donor card: shows consented profile fields only. Contact
// details stay private here and are shared through Live Availability instead.
function RegisteredDonorCard({ donor }: { donor: RegisteredDonor }) {
  return (
    <article className="glow-card flex h-full flex-col justify-between gap-2.5 rounded-xl border border-outline-variant bg-surface-lowest p-3.5 hover:border-primary/40 sm:gap-3 sm:rounded-2xl sm:p-4">
      <div className="flex flex-col gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-2.5">
          {donor.image ? (
            // Remote avatar URLs skip next/image optimization.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={donor.image}
              alt={donor.name}
              className="size-10 shrink-0 rounded-full border border-outline-variant object-cover sm:size-11"
            />
          ) : (
            <InitialsAvatar name={donor.name} size="md" />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <h3 className="truncate font-heading text-sm font-bold text-foreground sm:text-base">
                {donor.name}
              </h3>
              <BadgeCheck
                className="size-3.5 shrink-0 text-primary sm:size-4"
                aria-label="Active registered donor"
              />
            </div>
            <p className="truncate text-[11px] text-on-surface-variant sm:text-xs">
              {donor.district}, {donor.upazila}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-outline-variant bg-surface-low px-2 py-0.5 font-mono text-[10px] font-semibold text-primary sm:px-2.5 sm:text-[11px]">
            {donor.bloodGroup}
          </span>
        </div>

        <p className="inline-flex items-start gap-1.5 text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
          Registered donor profile — contact details stay private in this search.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant pt-2.5 sm:pt-3">
        <span className="inline-flex items-center rounded-full bg-success-container px-2 py-0.5 text-[10px] font-semibold text-on-success-container sm:px-2.5 sm:text-[11px]">
          Active donor
        </span>
        <span className="font-mono text-[10px] text-on-surface-variant sm:text-xs">
          Consent shared
        </span>
      </div>
    </article>
  );
}

// Maps URL query params from QuickSearch links into initial form + applied
// filters so deep links open with the right tab and results without effects.
function readInitialFilters(searchParams: URLSearchParams) {
  const mode: SearchMode =
    searchParams.get("tab") === "availability" ? "availability" : "registered";
  const bg = searchParams.get("bloodGroup");
  const dist = searchParams.get("district");
  const hasSearch = Boolean(bg || dist);

  const bloodGroup: BloodGroup = bg && isBloodGroup(bg) ? bg : "O+";
  // Accepts both stable district ids from QuickSearch and legacy name links.
  const district = hasSearch
    ? dist && (getDistrictById(dist) ?? getDistrictByName(dist))
      ? ((getDistrictById(dist) ?? getDistrictByName(dist))?.id ?? "all")
      : "all"
    : DEFAULT_DISTRICT_ID;

  const applied: AppliedSearch | null = hasSearch
    ? { bloodGroup, district, upazila: "all", includeCompatible: false }
    : null;

  return { mode, bloodGroup, district, applied };
}

// What: public donor search with Registered Donors and Live Availability tabs.
// Why: patients need one place to filter donors by group/district/upazila and
// reach available donors directly, while respecting the "no results before
// search" rule for the registered directory.
// How: remounts the inner view when URL query params change so QuickSearch
// links initialize filters synchronously; registered search only runs on
// submit/preset/URL params against the approved local preview dataset, live
// posts filter immediately, open a contact dialog, and link to detail pages.
export function SearchDonorsView() {
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();

  return (
    <SearchDonorsContent key={paramsKey} searchParams={searchParams} />
  );
}

function SearchDonorsContent({
  searchParams,
}: {
  searchParams: URLSearchParams;
}) {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [initial] = useState(() => readInitialFilters(searchParams));

  const [mode, setMode] = useState<SearchMode>(initial.mode);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(initial.bloodGroup);
  const [district, setDistrict] = useState(initial.district);
  const [upazila, setUpazila] = useState("all");
  const [includeCompatible, setIncludeCompatible] = useState(false);
  const [applied, setApplied] = useState<AppliedSearch | null>(initial.applied);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [contactPost, setContactPost] = useState<PublicAvailabilityPost | null>(null);

  const compatibilityHint = useMemo(
    () =>
      `Compatible donors for ${bloodGroup}: ${formatCompatibilityGroups(
        CAN_RECEIVE_FROM[bloodGroup],
      )}`,
    [bloodGroup],
  );

  // Registered directory stays hidden until an explicit search runs. The
  // backend enforces consent + active-account checks and returns safe fields.
  const registeredQuery = useApiQuery(
    mode === "registered" && applied
      ? `registered-donors:${applied.bloodGroup}:${applied.district}:${applied.upazila}:${applied.includeCompatible}`
      : null,
    (signal) =>
      getRegisteredDonors(
        {
          bloodGroup: applied?.bloodGroup,
          district:
            !applied || applied.district === "all"
              ? undefined
              : getDistrictName(applied.district) || undefined,
          upazila:
            !applied || applied.upazila === "all"
              ? undefined
              : getUpazilaName(applied.upazila) || undefined,
          includeCompatible: applied?.includeCompatible,
          limit: 50,
        },
        signal,
      ),
  );
  const registeredResults = registeredQuery.data?.items ?? [];
  const registeredTotal = registeredQuery.data?.meta.total ?? registeredResults.length;

  // Live availability posts come from the public backend endpoint and refetch
  // whenever the tab filters change. Only active, consented donor posts return.
  const availabilityQuery = useApiQuery(
    mode === "availability"
      ? `public-availability:${bloodGroup}:${district}:${upazila}:${includeCompatible}`
      : null,
    (signal) =>
      getPublicAvailability(
        {
          bloodGroup,
          district:
            district === "all"
              ? undefined
              : getDistrictName(district) || undefined,
          upazila:
            upazila === "all"
              ? undefined
              : getUpazilaName(upazila) || undefined,
          includeCompatible,
          limit: 50,
        },
        signal,
      ),
  );
  const availabilityResults = availabilityQuery.data?.items ?? [];

  function selectDistrict(next: string) {
    setDistrict(next);
    setUpazila("all");
  }

  function runSearch(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setApplied({ bloodGroup, district, upazila, includeCompatible });
    if (mode === "registered") {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function applyPreset(group: BloodGroup, presetDistrict: string) {
    setMode("registered");
    setBloodGroup(group);
    setDistrict(presetDistrict);
    setUpazila("all");
    setIncludeCompatible(false);
    setApplied({
      bloodGroup: group,
      district: presetDistrict,
      upazila: "all",
      includeCompatible: false,
    });
  }

  function resetSearch() {
    setApplied(null);
    setIncludeCompatible(false);
    setUpazila("all");
  }

  // Re-runs the registered search with compatible donor groups included so
  // the backend's trusted compatibility matrix is applied to the new query.
  function includeCompatibleRegistered() {
    setIncludeCompatible(true);
    setApplied((previous) =>
      previous ? { ...previous, includeCompatible: true } : previous,
    );
  }

  async function copyPhone(post: PublicAvailabilityPost) {
    const copied = await copyToClipboard(post.phone);
    if (copied) showToast.success("Donor phone number copied.");
    else showToast.error("Could not copy the phone number.");
  }

  async function copyDirectory() {
    const text = registeredResults
      .map(
        (donor) =>
          `${donor.name} (${donor.bloodGroup}) — ${donor.district}, ${donor.upazila}`,
      )
      .join("\n");
    const copied = await copyToClipboard(text);
    if (copied) {
      setSheetOpen(false);
      showToast.success("Donor directory copied to clipboard.");
    } else {
      showToast.error("Could not copy the donor directory.");
    }
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-6 pb-12 sm:px-6 sm:py-8 sm:pb-16 md:py-10 md:pb-20">
      <div className="flex flex-col gap-4 sm:gap-5 md:gap-7">
        <header className="max-w-3xl">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl sm:leading-tight md:text-4xl">
            Search verified blood donors
          </h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-on-surface-variant sm:mt-2 sm:text-sm md:text-base">
            Select a blood group, district, and upazila to find eligible donors
            near your hospital, or browse live donor availability posts.
          </p>
        </header>

        {/* Mode tabs */}
        <div className="flex flex-col gap-3 sm:gap-4">
          <div
            role="tablist"
            aria-label="Donor search mode"
            className="grid w-full grid-cols-2 rounded-lg border border-outline-variant bg-surface-low p-1 sm:inline-flex sm:w-fit sm:rounded-xl"
          >
            {(
              [
                { id: "registered", label: "Registered Donors" },
                { id: "availability", label: "Live Availability Posts" },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(tab.id)}
                  className={cn(
                    "shrink-0 rounded-md px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors sm:rounded-lg sm:px-4 sm:py-2 sm:text-sm",
                    active
                      ? "border border-outline-variant bg-surface-lowest text-primary shadow-sm"
                      : "text-on-surface-variant hover:text-foreground",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search form card */}
          <form
            onSubmit={runSearch}
            className="flex flex-col gap-3.5 rounded-xl border border-outline-variant bg-surface-lowest p-3.5 sm:gap-4 sm:rounded-2xl sm:p-5 md:gap-5 md:p-6"
          >
            <div className="flex flex-col gap-1.5 sm:gap-2">
              <span className="text-[11px] font-semibold text-on-surface-variant sm:text-xs">
                Quick select blood group
              </span>
              <div className="grid grid-cols-4 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                {BLOOD_GROUPS.map((group) => {
                  const active = bloodGroup === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      onClick={() => setBloodGroup(group)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-full border px-2 py-1.5 font-mono text-[11px] font-semibold transition-colors sm:px-3.5 sm:text-xs",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-outline-variant bg-surface-low text-foreground hover:border-primary/40",
                      )}
                    >
                      {group}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4 lg:gap-4">
              <label className={labelClass}>
                <span>Blood Group</span>
                <select
                  value={bloodGroup}
                  onChange={(event) =>
                    setBloodGroup(event.target.value as BloodGroup)
                  }
                  className={`${inputClass} font-mono`}
                >
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass}>
                <span>District</span>
                <DistrictSelect
                  value={district}
                  onChange={selectDistrict}
                  includeAll
                  allLabel="All Districts"
                  className={inputClass}
                />
              </label>

              <label className={`${labelClass} col-span-2 sm:col-span-1`}>
                <span>Upazila</span>
                <UpazilaSelect
                  districtId={district === "all" ? "" : district}
                  value={upazila}
                  onChange={setUpazila}
                  includeAll
                  allLabel="All Upazilas"
                  className={inputClass}
                />
              </label>

              <div className="col-span-2 flex items-end sm:col-span-1">
                <button
                  type="submit"
                  className="pulse-btn inline-flex h-10 w-full items-center justify-center gap-1.5 text-xs font-semibold md:h-11 md:gap-2 md:text-sm"
                >
                  <Search className="size-3.5 md:size-4" aria-hidden="true" />
                  Search Donors
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 border-t border-outline-variant pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:pt-4">
              <label className="inline-flex cursor-pointer items-start gap-1.5 text-[11px] leading-snug text-on-surface-variant sm:items-center sm:gap-2 sm:text-xs md:text-sm">
                <input
                  type="checkbox"
                  checked={includeCompatible}
                  onChange={(event) => setIncludeCompatible(event.target.checked)}
                  className="mt-0.5 size-3.5 shrink-0 rounded border-outline-variant accent-[var(--primary)] sm:mt-0 sm:size-4"
                />
                Include compatible universal donors (e.g., O-)
              </label>
              <p className="text-[10px] font-medium text-primary sm:text-xs">
                {compatibilityHint}
              </p>
            </div>
          </form>
        </div>

        {/* Registered donors tab */}
        {mode === "registered" && (
          <div ref={resultsRef} className="scroll-mt-24">
            {!applied ? (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-outline-variant bg-surface-lowest px-4 py-8 text-center sm:gap-4 sm:rounded-2xl sm:px-6 sm:py-10 md:py-14">
                <span className="grid size-12 place-items-center rounded-full bg-surface-low text-primary sm:size-14">
                  <UserSearch className="size-5 sm:size-6" aria-hidden="true" />
                </span>
                <div className="max-w-md">
                  <h2 className="font-heading text-lg font-bold text-foreground sm:text-xl">
                    Ready to find a donor
                  </h2>
                  <p className="mt-1 text-[13px] leading-relaxed text-on-surface-variant sm:mt-1.5 sm:text-sm">
                    Select a blood group and location above, then click{" "}
                    <strong className="text-foreground">Search Donors</strong> —
                    or try a quick preset below.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => applyPreset("O+", DEFAULT_DISTRICT_ID)}
                    className={secondaryBtn}
                  >
                    O+ Donors in Dhaka
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset("O-", DEFAULT_DISTRICT_ID)}
                    className={secondaryBtn}
                  >
                    O- Universal Donors
                  </button>
                </div>
              </div>
            ) : registeredQuery.isLoading && !registeredQuery.data ? (
              <LoadingPanel rows={4} />
            ) : registeredQuery.error ? (
              <ErrorState
                message={registeredQuery.error}
                onRetry={registeredQuery.refetch}
              />
            ) : registeredResults.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-outline-variant bg-surface-lowest px-4 py-8 text-center sm:gap-4 sm:rounded-2xl sm:px-6 sm:py-10">
                <span className="grid size-11 place-items-center rounded-full bg-surface-container text-primary sm:size-12">
                  <Search className="size-4 sm:size-5" aria-hidden="true" />
                </span>
                <div className="max-w-md">
                  <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
                    No matching donors found
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-on-surface-variant sm:mt-1.5 sm:text-sm">
                    No consented registered donors match {applied.bloodGroup} in{" "}
                    {applied.district === "all"
                      ? "any district"
                      : getDistrictName(applied.district) ||
                        "the selected district"}
                    {applied.upazila !== "all"
                      ? `, ${getUpazilaName(applied.upazila)}`
                      : ""}. Only active donors who enabled registered donor
                    search appear here. Try a wider district or include
                    compatible donors.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={includeCompatibleRegistered}
                    className={secondaryBtn}
                  >
                    Include Compatible Donors
                  </button>
                  <button
                    type="button"
                    onClick={resetSearch}
                    className="pulse-btn inline-flex items-center justify-center px-4 py-2 text-[11px] font-semibold sm:px-5 sm:py-2.5 sm:text-sm"
                  >
                    Reset Search
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 sm:gap-5">
                <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                  <div>
                    <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                      Matching donors
                    </h2>
                    <p className="mt-0.5 text-xs text-on-surface-variant sm:text-sm">
                      Showing {registeredResults.length}
                      {registeredTotal > registeredResults.length
                        ? ` of ${registeredTotal}`
                        : ""}{" "}
                      active {registeredResults.length === 1 ? "donor" : "donors"}{" "}
                      who consented to registered search
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSheetOpen(true)}
                    className={secondaryBtn}
                  >
                    <FileText className="size-4 text-primary" aria-hidden="true" />
                    Donor Directory Sheet
                  </button>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {registeredResults.map((donor) => (
                    <RegisteredDonorCard key={donor.id} donor={donor} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Live availability tab */}
        {mode === "availability" && (
          <div className="flex flex-col gap-3 sm:gap-5">
            <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center sm:gap-3">
              <div>
                <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  Nearby donors ready to donate
                </h2>
                <p className="mt-0.5 text-xs text-on-surface-variant sm:text-sm">
                  Showing {availabilityResults.length} live availability{" "}
                  {availabilityResults.length === 1 ? "post" : "posts"} — active
                  donors who consented to share direct contact details
                </p>
              </div>
            </div>

            {availabilityQuery.isLoading && !availabilityQuery.data ? (
              <LoadingPanel rows={4} />
            ) : availabilityQuery.error ? (
              <ErrorState
                message={availabilityQuery.error}
                onRetry={availabilityQuery.refetch}
              />
            ) : availabilityResults.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-outline-variant bg-surface-lowest px-4 py-8 text-center sm:gap-4 sm:rounded-2xl sm:px-6 sm:py-10">
                <span className="grid size-11 place-items-center rounded-full bg-surface-container text-primary sm:size-12">
                  <Search className="size-4 sm:size-5" aria-hidden="true" />
                </span>
                <div className="max-w-md">
                  <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
                    No live availability posts match your filter
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-on-surface-variant sm:mt-1.5 sm:text-sm">
                    Try a different blood group or district, or browse all live
                    donor availability posts.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setBloodGroup("O+");
                      setDistrict("all");
                      setUpazila("all");
                      setIncludeCompatible(true);
                    }}
                    className={secondaryBtn}
                  >
                    Widen Compatibility
                  </button>
                  <Link
                    href="/live-availability"
                    className="pulse-btn inline-flex items-center justify-center px-4 py-2 text-[11px] font-semibold sm:px-5 sm:py-2.5 sm:text-sm"
                  >
                    View Live Availability
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                {availabilityResults.map((post) => (
                  <article
                    key={post.id}
                    className="glow-card flex h-full flex-col justify-between gap-2.5 rounded-xl border border-outline-variant bg-surface-lowest p-3.5 hover:border-primary/40 sm:gap-3 sm:rounded-2xl sm:p-4"
                  >
                    <div className="flex flex-col gap-2.5 sm:gap-3">
                      <div className="flex items-center gap-2 sm:gap-2.5">
                        <InitialsAvatar name={post.name} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <h3 className="truncate font-heading text-sm font-bold text-foreground sm:text-base">
                              {post.name}
                            </h3>
                            <BadgeCheck
                              className="size-3.5 shrink-0 text-primary sm:size-4"
                              aria-label="Verified donor"
                            />
                          </div>
                          <p className="truncate text-[11px] text-on-surface-variant sm:text-xs">
                            {post.district}, {post.upazila}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full border border-outline-variant bg-surface-low px-2 py-0.5 font-mono text-[10px] font-semibold text-primary sm:px-2.5 sm:text-[11px]">
                          {post.bloodGroup}
                        </span>
                      </div>

                      <div className="flex flex-col gap-0.5 rounded-xl bg-surface-low p-2.5 sm:gap-1 sm:p-3">
                        <span className="truncate text-xs font-semibold text-foreground sm:text-sm">
                          {post.area}
                        </span>
                        <span className="font-mono text-[11px] text-success sm:text-xs">
                          {post.availableTime}
                        </span>
                      </div>

                      {post.note && (
                        <p className="text-xs leading-relaxed text-on-surface-variant sm:text-sm">
                          {post.note}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant pt-2.5 sm:pt-3">
                      <Link
                        href={`/live-availability/${encodeURIComponent(post.id)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-outline-variant bg-surface-low px-2.5 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/50 sm:gap-1.5 sm:px-3 sm:py-2 sm:text-xs"
                      >
                        View Details
                        <ArrowRight className="size-3 sm:size-3.5" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setContactPost(post)}
                        className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:gap-1.5 sm:px-3 sm:py-2 sm:text-xs"
                      >
                        <PhoneCall className="size-3 sm:size-3.5" aria-hidden="true" />
                        Contact Donor
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Contact available donor dialog */}
      <Dialog
        open={Boolean(contactPost)}
        onOpenChange={(open) => {
          if (!open) setContactPost(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="w-full max-w-md gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-md"
        >
          <DialogHeader className="gap-1 border-b border-outline-variant p-5">
            <DialogTitle className="font-heading text-lg font-bold text-foreground">
              Contact Available Donor
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed text-on-surface-variant">
              Reach out directly for urgent hospital coordination.
            </DialogDescription>
          </DialogHeader>

          {contactPost && (
            <div className="flex flex-col gap-4 p-5">
              <div className="flex flex-col gap-1.5 rounded-xl border border-outline-variant bg-surface-low p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-base font-bold text-foreground">
                    {contactPost.name}
                  </span>
                  <span className="rounded-full border border-outline-variant bg-surface-lowest px-2.5 py-0.5 font-mono text-xs font-semibold text-primary">
                    {contactPost.bloodGroup}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant">
                  {buildAddressText(
                    contactPost.area,
                    contactPost.upazila,
                    contactPost.district,
                  )}
                </p>
                <p className="font-mono text-xs text-success">
                  {contactPost.availableTime}
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => copyPhone(contactPost)}
                  className={cn(secondaryBtn, "w-full")}
                >
                  <Copy className="size-4 text-primary" aria-hidden="true" />
                  Copy Phone / WhatsApp
                </button>
                <a
                  href={`mailto:${contactPost.email}`}
                  className={cn(secondaryBtn, "w-full")}
                >
                  <Mail className="size-4 text-primary" aria-hidden="true" />
                  Email Donor
                </a>
              </div>

              <button
                type="button"
                onClick={() => setContactPost(null)}
                className="mx-auto inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
                Close
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Donor directory sheet preview dialog */}
      <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-h-[90svh] w-full max-w-2xl gap-0 overflow-y-auto rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-2xl"
        >
          <DialogHeader className="gap-1 border-b border-outline-variant p-5">
            <DialogTitle className="font-heading text-lg font-bold text-foreground">
              Emergency Donor Directory Sheet
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed text-on-surface-variant">
              Safe list of matching consented donors for hospital coordination.
              Contact details stay private unless shared through Live
              Availability.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 p-5">
            <div className="overflow-x-auto rounded-xl border border-outline-variant">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead className="border-b border-outline-variant bg-surface-low">
                  <tr className="text-[11px] tracking-wide text-on-surface-variant uppercase">
                    <th scope="col" className="px-3 py-2.5 font-semibold">Donor</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Group</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">District</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Upazila</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Privacy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {registeredResults.map((donor) => (
                    <tr key={donor.id}>
                      <td className="px-3 py-2.5 font-medium text-foreground">
                        {donor.name}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs font-semibold text-primary">
                        {donor.bloodGroup}
                      </td>
                      <td className="px-3 py-2.5 text-on-surface-variant">
                        {donor.district}
                      </td>
                      <td className="px-3 py-2.5 text-on-surface-variant">
                        {donor.upazila}
                      </td>
                      <td className="px-3 py-2.5 text-xs font-medium text-success">
                        Contact private
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className={secondaryBtn}
              >
                Close
              </button>
              <button
                type="button"
                onClick={copyDirectory}
                className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
              >
                <Copy className="size-4" aria-hidden="true" />
                Copy Donor List
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
