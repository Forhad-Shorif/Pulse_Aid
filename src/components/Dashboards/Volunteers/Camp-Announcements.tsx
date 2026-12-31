"use client";

import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Megaphone,
  Pencil,
  PlusCircle,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";

import {
  ConfirmDialog,
  dashboardCardClass,
  dashboardInputClass,
  dashboardSelectClass,
  dashboardTextareaClass,
  EmptyState,
  ErrorState,
  FilterTabs,
  formatDhakaDate,
  getErrorMessage,
  LoadingPanel,
  PageHeader,
  StatusBadge,
} from "@/components/Dashboards/DashboardUi";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DistrictSelect, UpazilaSelect } from "@/components/shared/LocationSelects";
import { useApiQuery } from "@/hooks/useApiQuery";
import {
  archiveBloodCamp,
  createBloodCamp,
  getMyCamps,
  updateBloodCamp,
} from "@/lib/api/Dashboard_Api";
import {
  getDistrictById,
  getDistrictByName,
} from "@/lib/constants/districts";
import {
  getUpazilaById,
  getUpazilaByName,
} from "@/lib/constants/upazilas";
import type { BloodCamp } from "@/lib/types/blood-camp";
import { bloodCampSchema, type BloodCampForm } from "@/lib/validation/volunteer/blood-camp";
import { firstErrorMessage } from "@/lib/validation/form";

type CampTab = "all" | "upcoming" | "completed";

const CAMP_TABS: { label: string; value: CampTab }[] = [
  { label: "All Posted", value: "all" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Completed", value: "completed" },
];

const PRIORITY_GROUP_OPTIONS = [
  { label: "All Groups", value: "all" },
  { label: "O+ & O- Urgent", value: ["O+", "O-"] },
  { label: "A+ & AB+ Needed", value: ["A+", "AB+"] },
  { label: "B+ & B- Needed", value: ["B+", "B-"] },
] as const;

const PRIORITY_GROUPS = PRIORITY_GROUP_OPTIONS.map((option) => option.label);

// Maps stored priority groups back to the select label used by the form.
function priorityGroupLabel(groups: BloodCamp["priorityGroups"]): string {
  if (groups === "all") return "All Groups";
  const match = PRIORITY_GROUP_OPTIONS.find(
    (option) =>
      Array.isArray(option.value) &&
      option.value.length === groups.length &&
      option.value.every((group) => groups.includes(group)),
  );
  return match?.label ?? "All Groups";
}

function initialCampForm(camp: BloodCamp | null): BloodCampForm {
  const savedDistrict = camp?.district
    ? getDistrictByName(camp.district)
    : undefined;
  const district = savedDistrict ?? getDistrictByName("Dhaka");
  const upazila = camp?.upazila
    ? getUpazilaByName(camp.upazila, district?.id)
    : undefined;
  return {
    title: camp?.title ?? "",
    districtId: district?.id ?? "",
    priorityGroup: camp ? priorityGroupLabel(camp.priorityGroups) : "All Groups",
    venue: camp?.venue ?? "",
    upazilaId: upazila?.id ?? "",
    date: camp?.date ? camp.date.slice(0, 10) : "",
    startTime: camp?.startTime?.slice(0, 5) ?? "",
    endTime: camp?.endTime?.slice(0, 5) ?? "",
    instructions: camp?.instructions ?? "",
  };
}

// Create/edit camp modal. Only renders while open so each session starts clean.
function CampFormDialog({
  camp,
  open,
  onOpenChange,
  onSaved,
}: {
  camp: BloodCamp | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<BloodCampForm>(() => initialCampForm(camp));
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function setField<K extends keyof BloodCampForm>(
    key: K,
    value: BloodCampForm[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const parsed = bloodCampSchema.safeParse(form);
    if (!parsed.success) {
      setError(firstErrorMessage(parsed.error));
      return;
    }
    const data = parsed.data;

    setIsSaving(true);
    setError(null);
    const selectedPriority =
      PRIORITY_GROUP_OPTIONS.find(
        (option) => option.label === data.priorityGroup,
      ) ?? PRIORITY_GROUP_OPTIONS[0];
    const priorityGroups: string[] | "all" =
      selectedPriority.value === "all"
        ? "all"
        : [...selectedPriority.value];
    const body: Record<string, string | string[]> = {
      title: data.title,
      district: getDistrictById(data.districtId)?.name ?? "",
      priorityGroups,
      venue: data.venue,
      upazila: getUpazilaById(data.upazilaId)?.name ?? "",
      date: data.date,
      startTime: data.startTime,
      endTime: data.endTime,
      instructions: data.instructions,
    };

    try {
      if (camp) {
        await updateBloodCamp(camp.id, body);
      } else {
        await createBloodCamp(body);
      }
      onOpenChange(false);
      onSaved();
    } catch (caught) {
      setError(
        getErrorMessage(
          caught,
          "Could not save the camp announcement. Please try again.",
        ),
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSaving) onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[90svh] w-full max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-2xl"
      >
        <DialogHeader className="gap-1 border-b border-outline-variant px-4 py-4 text-left sm:px-6 sm:py-5">
          <DialogTitle className="font-heading text-base font-bold sm:text-lg">
            {camp ? "Edit Blood Camp Announcement" : "Post New Blood Camp Announcement"}
          </DialogTitle>
          <DialogDescription className="text-[11px] text-on-surface-variant sm:text-xs">
            Published cards appear on the donor Blood Camps page.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col overflow-y-auto">
          <div className="grid grid-cols-1 gap-2.5 px-3.5 py-3.5 sm:grid-cols-2 sm:gap-3 sm:px-4 sm:py-4 lg:px-5">
            <label className="flex flex-col gap-1 sm:col-span-2 sm:gap-1.5">
              <span className="text-[11px] font-semibold text-foreground sm:text-xs">
                Camp / Event Title
              </span>
              <input
                type="text"
                value={form.title}
                onChange={(event) => setField("title", event.target.value)}
                placeholder="e.g., Winter Voluntary Blood Drive"
                className={dashboardInputClass}
              />
            </label>

            <label className="flex flex-col gap-1 sm:gap-1.5">
              <span className="text-[11px] font-semibold text-foreground sm:text-xs">District</span>
              <DistrictSelect
                value={form.districtId}
                onChange={(nextDistrictId) => {
                  setField("districtId", nextDistrictId);
                  setField("upazilaId", "");
                }}
                placeholder="Select district"
                className={dashboardSelectClass}
              />
            </label>

            <label className="flex flex-col gap-1 sm:gap-1.5">
              <span className="text-[11px] font-semibold text-foreground sm:text-xs">
                Priority Group
              </span>
              <select
                value={form.priorityGroup}
                onChange={(event) => setField("priorityGroup", event.target.value)}
                className={dashboardSelectClass}
              >
                {PRIORITY_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 sm:gap-1.5">
              <span className="text-[11px] font-semibold text-foreground sm:text-xs">
                Hospital / Venue
              </span>
              <input
                type="text"
                value={form.venue}
                onChange={(event) => setField("venue", event.target.value)}
                placeholder="e.g., Chattogram Medical College Hospital"
                className={dashboardInputClass}
              />
            </label>

            <label className="flex flex-col gap-1 sm:gap-1.5">
              <span className="text-[11px] font-semibold text-foreground sm:text-xs">Upazila</span>
              <UpazilaSelect
                districtId={form.districtId}
                value={form.upazilaId}
                onChange={(nextUpazilaId) => setField("upazilaId", nextUpazilaId)}
                placeholder="Select upazila"
                className={dashboardSelectClass}
              />
            </label>

            <label className="flex flex-col gap-1 sm:gap-1.5">
              <span className="text-[11px] font-semibold text-foreground sm:text-xs">Date</span>
              <input
                type="date"
                value={form.date}
                onChange={(event) => setField("date", event.target.value)}
                className={dashboardInputClass}
              />
            </label>

            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <label className="flex flex-col gap-1 sm:gap-1.5">
                <span className="text-[11px] font-semibold text-foreground sm:text-xs">
                  Start Time
                </span>
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(event) => setField("startTime", event.target.value)}
                  className={dashboardInputClass}
                />
              </label>
              <label className="flex flex-col gap-1 sm:gap-1.5">
                <span className="text-[11px] font-semibold text-foreground sm:text-xs">End Time</span>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(event) => setField("endTime", event.target.value)}
                  className={dashboardInputClass}
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 sm:col-span-2 sm:gap-1.5">
              <span className="text-[11px] font-semibold text-foreground sm:text-xs">
                Instructions for Donors
              </span>
              <textarea
                rows={3}
                value={form.instructions}
                onChange={(event) => setField("instructions", event.target.value)}
                placeholder="Screening, refreshments, what donors should bring..."
                className={dashboardTextareaClass}
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-danger/25 bg-danger/10 px-3 py-2 text-xs font-medium text-danger sm:col-span-2"
              >
                {error}
              </p>
            )}
          </div>

          <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2 rounded-b-2xl border-t border-outline-variant bg-surface-low px-4 py-3 sm:px-6 sm:py-4">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => onOpenChange(false)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 text-xs font-semibold text-foreground hover:bg-surface-container disabled:opacity-50 sm:h-10 sm:px-4 sm:text-sm"
            >
              <X className="size-3.5 sm:size-4" aria-hidden="true" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="pulse-btn inline-flex h-9 items-center gap-1.5 px-3.5 text-xs font-semibold disabled:opacity-65 sm:h-10 sm:px-5 sm:text-sm"
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              {isSaving ? "Saving..." : camp ? "Save Changes" : "Save & Publish"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CampAnnouncementsPage() {
  const [status, setStatus] = useState<CampTab>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BloodCamp | null>(null);
  const [archiving, setArchiving] = useState<BloodCamp | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const query = useApiQuery(`my-camps:${status}`, (signal) =>
    getMyCamps(status === "all" ? undefined : status, signal),
  );
  const camps = query.data ?? [];

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
    setNotice(null);
  }

  function openEdit(camp: BloodCamp) {
    setEditing(camp);
    setFormOpen(true);
    setNotice(null);
  }

  return (
    <>
      <PageHeader
        icon={Megaphone}
        title="Blood Camp Announcements"
        description="View all blood donation drives you have posted and announce new camps for donors to attend."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="pulse-btn inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] font-semibold sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs"
          >
            <PlusCircle className="size-3.5 sm:size-4" aria-hidden="true" />
            New Announcement
          </button>
        }
      />

      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-lg border border-success/25 bg-success-container px-3 py-2 text-[11px] font-medium text-on-success-container sm:px-4 sm:py-2.5 sm:text-xs"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}

      <FilterTabs
        ariaLabel="Filter camp announcements by status"
        options={CAMP_TABS}
        value={status}
        onChange={(next) => {
          setStatus(next);
          setNotice(null);
        }}
      />

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={4} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : camps.length === 0 ? (
        <EmptyState
          title="No camp announcements posted"
          description="Create a blood camp announcement so donors can find your drive by district and date."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="pulse-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs"
            >
              <PlusCircle className="size-3.5 sm:size-4" aria-hidden="true" />
              Post New Blood Camp
            </button>
          }
        />
      ) : (
        <section className="grid grid-cols-1 gap-2.5 sm:gap-3 md:grid-cols-2">
          {camps.map((camp) => (
            <article
              key={camp.id}
              className={`${dashboardCardClass} flex h-full flex-col justify-between gap-2.5 p-3 sm:gap-3 sm:p-4 lg:p-5`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge
                    status={camp.status}
                    className="px-2 py-0.5 text-[10px]"
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(camp)}
                      aria-label={`Edit camp ${camp.title}`}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-[11px] font-semibold text-foreground hover:bg-surface-low sm:h-8 sm:text-xs"
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setArchiving(camp)}
                      aria-label={`Archive camp ${camp.title}`}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-danger/25 bg-danger/5 px-2.5 text-[11px] font-semibold text-danger hover:bg-danger/10 sm:h-8 sm:text-xs"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Archive
                    </button>
                  </div>
                </div>

                <h2 className="font-heading text-sm font-bold text-foreground sm:text-base lg:text-lg">
                  {camp.title || "Blood donation camp"}
                </h2>

                <p className="text-xs text-on-surface-variant sm:text-sm">
                  {[camp.venue, camp.upazila].filter(Boolean).join(", ") || "Venue not set"}
                </p>
                {camp.instructions && (
                  <p className="text-xs leading-relaxed text-on-surface-variant lg:text-sm">
                    {camp.instructions}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-outline-variant pt-2.5 text-[11px] text-on-surface-variant sm:pt-3 sm:text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-primary">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {[camp.district, camp.upazila].filter(Boolean).join(" · ") || "—"}
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  {formatDhakaDate(camp.date)}
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {[camp.startTime?.slice(0, 5), camp.endTime?.slice(0, 5)]
                    .filter(Boolean)
                    .join("–") || "—"}
                </span>
              </div>
            </article>
          ))}
        </section>
      )}

      {formOpen && (
        <CampFormDialog
          key={editing?.id ?? "new-camp"}
          camp={editing}
          open={formOpen}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditing(null);
          }}
          onSaved={() => {
            setNotice(
              editing
                ? "Camp announcement updated successfully."
                : "Camp announcement saved.",
            );
            query.refetch();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(archiving)}
        onOpenChange={(open) => {
          if (!open) setArchiving(null);
        }}
        title="Archive camp announcement?"
        description={
          archiving
            ? `"${archiving.title || "This camp"}" will be removed from the donor Blood Camps page. This cannot be undone.`
            : ""
        }
        confirmLabel="Archive"
        onConfirm={async () => {
          if (!archiving) return;
          await archiveBloodCamp(archiving.id);
          setNotice("Camp announcement archived.");
          query.refetch();
        }}
      />
    </>
  );
}
