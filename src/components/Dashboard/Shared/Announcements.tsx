"use client";

import Link from "next/link";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  Loader2,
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
  formatDhakaDate,
  LoadingPanel,
  PageHeader,
  StatusBadge,
} from "@/components/Dashboard/Shared/DashboardUi";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApiQuery } from "@/hooks/useApiQuery";
import { ApiError } from "@/lib/api/client";
import {
  archiveAnnouncement,
  createAnnouncement,
  getMyAnnouncements,
  getPublishedAnnouncements,
  updateAnnouncement,
  type AnnouncementDTO,
} from "@/lib/api/dashboard";

const CATEGORIES = [
  { value: "emergency_alert", label: "Emergency Alert" },
  { value: "safety_guideline", label: "Safety Guideline" },
  { value: "hospital_notice", label: "Hospital Notice" },
  { value: "general_update", label: "General Update" },
] as const;

const PRIORITIES = [
  { value: "high", label: "High Priority" },
  { value: "normal", label: "Normal" },
] as const;

const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((item) => [item.value, item.label]),
);

function categoryLabel(value: string): string {
  return (
    CATEGORY_LABELS[value.trim().toLowerCase().replace(/[\s-]+/g, "_")] ||
    value.replace(/[_-]+/g, " ") ||
    "Notice"
  );
}

type AnnouncementFormState = {
  title: string;
  category: string;
  priority: string;
  details: string;
};

function initialAnnouncementForm(item: AnnouncementDTO | null): AnnouncementFormState {
  return {
    title: item?.title ?? "",
    category: item?.category || "emergency_alert",
    priority: item?.priority === "high" ? "high" : "normal",
    details: item?.details ?? "",
  };
}

// Volunteer create/edit notice dialog. Only mounted while open so state resets.
function AnnouncementFormDialog({
  item,
  open,
  onOpenChange,
  onSaved,
}: {
  item: AnnouncementDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<AnnouncementFormState>(() =>
    initialAnnouncementForm(item),
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function setField<K extends keyof AnnouncementFormState>(
    key: K,
    value: AnnouncementFormState[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    if (form.title.trim().length < 3) {
      setError("Please enter an announcement title.");
      return;
    }
    if (form.details.trim().length < 10) {
      setError("Please write announcement details (at least 10 characters).");
      return;
    }

    setIsSaving(true);
    setError(null);
    const body = {
      title: form.title.trim(),
      category: form.category,
      priority: form.priority,
      details: form.details.trim(),
    };

    try {
      if (item) {
        await updateAnnouncement(item.id, body);
      } else {
        await createAnnouncement(body);
      }
      onOpenChange(false);
      onSaved();
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Could not publish the announcement. Please try again.",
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
        className="max-h-[90svh] w-full max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-lg"
      >
        <DialogHeader className="gap-1 border-b border-outline-variant px-6 py-5 text-left">
          <DialogTitle className="font-heading text-lg font-bold">
            {item ? "Edit Important Notice" : "Post Important Announcement"}
          </DialogTitle>
          <DialogDescription className="text-xs text-on-surface-variant">
            Published notices are visible to all donors in their dashboard.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col overflow-y-auto">
          <div className="grid grid-cols-1 gap-4 px-6 py-5 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-foreground">
                Announcement Title
              </span>
              <input
                type="text"
                value={form.title}
                onChange={(event) => setField("title", event.target.value)}
                placeholder="e.g., Urgent O- & AB- Reserve Shortage"
                className={dashboardInputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Topic / Category
              </span>
              <select
                value={form.category}
                onChange={(event) => setField("category", event.target.value)}
                className={dashboardSelectClass}
              >
                {CATEGORIES.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">Priority</span>
              <select
                value={form.priority}
                onChange={(event) => setField("priority", event.target.value)}
                className={dashboardSelectClass}
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-foreground">
                Announcement Details
              </span>
              <textarea
                rows={4}
                value={form.details}
                onChange={(event) => setField("details", event.target.value)}
                placeholder="Explain the shortage, update, or safety reminder clearly..."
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

          <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2 rounded-b-2xl border-t border-outline-variant bg-surface-low px-6 py-4">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => onOpenChange(false)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-4 text-sm font-semibold text-foreground hover:bg-surface-container disabled:opacity-50"
            >
              <X className="size-4" aria-hidden="true" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="pulse-btn inline-flex h-10 items-center gap-1.5 px-5 text-sm font-semibold disabled:opacity-65"
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              {isSaving ? "Publishing..." : "Publish Notice"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// What: volunteer notice management view (create/edit/archive own notices).
// Why: volunteers publish urgent notices without touching donor read-only feed.
// How: exported for the volunteer role route; links stay inside `/dashboard/volunteers`.
export function VolunteerAnnouncementsPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AnnouncementDTO | null>(null);
  const [archiving, setArchiving] = useState<AnnouncementDTO | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const query = useApiQuery("my-announcements", getMyAnnouncements);
  const items = query.data ?? [];

  return (
    <>
      <PageHeader
        icon={Bell}
        title="Important Announcements"
        description="Publish urgent blood shortages, hospital policy updates, or general community notices visible to all donors."
        action={
          <>
            <Link
              href="/dashboard/volunteers/blood-camp-announcements"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low"
            >
              <Megaphone className="size-4 text-primary" aria-hidden="true" />
              Camp Announcements
            </Link>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
                setNotice(null);
              }}
              className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
            >
              <PlusCircle className="size-4" aria-hidden="true" />
              New Important Notice
            </button>
          </>
        }
      />

      <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface-container px-3 py-1 text-[11px] font-semibold text-primary">
        <Bell className="size-3.5" aria-hidden="true" />
        Important Community Updates
      </p>

      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-lg border border-success/25 bg-success-container px-4 py-3 text-sm font-medium text-on-success-container"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={4} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No announcements published yet"
          description="Publish an important notice to inform donors about shortages, hospital updates, or safety reminders."
          action={
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="pulse-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
            >
              <PlusCircle className="size-4" aria-hidden="true" />
              New Important Notice
            </button>
          }
        />
      ) : (
        <section className="flex flex-col gap-3">
          {items.map((item) => (
            <article
              key={item.id}
              className={`${dashboardCardClass} flex flex-col gap-3 p-5`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={item.priority} />
                  <span className="rounded-full border border-outline-variant bg-surface-low px-2.5 py-1 text-[11px] font-semibold text-foreground">
                    {categoryLabel(item.category)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(item);
                      setFormOpen(true);
                      setNotice(null);
                    }}
                    aria-label={`Edit notice ${item.title}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-xs font-semibold text-foreground hover:bg-surface-low"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setArchiving(item)}
                    aria-label={`Archive notice ${item.title}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-danger/25 bg-danger/5 px-2.5 text-xs font-semibold text-danger hover:bg-danger/10"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Archive
                  </button>
                </div>
              </div>

              <h2 className="font-heading text-lg font-bold text-foreground">
                {item.title || "Untitled notice"}
              </h2>
              {item.details && (
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  {item.details}
                </p>
              )}
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-outline-variant pt-3 text-xs text-on-surface-variant">
                <span className="inline-flex items-center gap-1 font-mono">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  {formatDhakaDate(item.publishedAt)}
                </span>
                {item.authorName && (
                  <span>By {item.authorName} (Volunteer)</span>
                )}
              </p>
            </article>
          ))}
        </section>
      )}

      {formOpen && (
        <AnnouncementFormDialog
          key={editing?.id ?? "new-announcement"}
          item={editing}
          open={formOpen}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditing(null);
          }}
          onSaved={() => {
            setNotice(
              editing ? "Notice updated successfully." : "Notice published.",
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
        title="Archive important notice?"
        description={
          archiving
            ? `"${archiving.title || "This notice"}" will be removed from the donor announcements feed.`
            : ""
        }
        confirmLabel="Archive"
        onConfirm={async () => {
          if (!archiving) return;
          await archiveAnnouncement(archiving.id);
          setNotice("Notice archived.");
          query.refetch();
        }}
      />
    </>
  );
}

// What: donor read-only feed of published notices.
// Why: donors receive important notices without management controls.
// How: exported for the donor role route; link stays inside `/dashboard/donors`.
export function PublishedAnnouncementsPage() {
  const query = useApiQuery("published-announcements", getPublishedAnnouncements);
  const items = query.data ?? [];

  return (
    <>
      <PageHeader
        icon={Bell}
        title="Important Announcements"
        description="Urgent blood shortage alerts, safety policies, and hospital schedule updates posted by PulseAid Volunteers."
        action={
          <Link
            href="/dashboard/donors/blood-camps"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low"
          >
            <Megaphone className="size-4 text-primary" aria-hidden="true" />
            View Blood Camps
          </Link>
        }
      />

      <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface-container px-3 py-1 text-[11px] font-semibold text-primary">
        <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
        From Volunteer Coordinators
      </p>

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={4} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No published notices yet"
          description="Verified announcements from volunteer coordinators will appear here when they are published."
        />
      ) : (
        <section className="flex flex-col gap-3">
          {items.map((item) => (
            <article
              key={item.id}
              className={`${dashboardCardClass} flex flex-col gap-2.5 p-5`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={item.priority} />
                <span className="rounded-full border border-outline-variant bg-surface-low px-2.5 py-1 text-[11px] font-semibold text-foreground">
                  {categoryLabel(item.category)}
                </span>
              </div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                {item.title || "Untitled notice"}
              </h2>
              {item.details && (
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  {item.details}
                </p>
              )}
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-outline-variant pt-3 text-xs text-on-surface-variant">
                <span className="inline-flex items-center gap-1 font-mono">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  {formatDhakaDate(item.publishedAt)}
                </span>
                <span>
                  {item.authorName
                    ? `${item.authorName} (Volunteer)`
                    : "Volunteer Team"}
                </span>
              </p>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
