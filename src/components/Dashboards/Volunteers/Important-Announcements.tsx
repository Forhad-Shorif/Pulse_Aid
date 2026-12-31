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
import { useApiQuery } from "@/hooks/useApiQuery";
import {
  archiveAnnouncement,
  createAnnouncement,
  getMyAnnouncements,
  updateAnnouncement,
} from "@/lib/api/Dashboard_Api";
import {
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_PRIORITIES,
  announcementCategoryLabel,
} from "@/lib/constants/announcements";
import type { Announcement } from "@/lib/types/announcement";
import {
  announcementSchema,
  type AnnouncementForm,
} from "@/lib/validation/volunteer/announcement";
import { firstErrorMessage } from "@/lib/validation/form";

function initialAnnouncementForm(item: Announcement | null): AnnouncementForm {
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
  item: Announcement | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<AnnouncementForm>(() =>
    initialAnnouncementForm(item),
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function setField<K extends keyof AnnouncementForm>(
    key: K,
    value: AnnouncementForm[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const parsed = announcementSchema.safeParse(form);
    if (!parsed.success) {
      setError(firstErrorMessage(parsed.error));
      return;
    }
    const data = parsed.data;

    setIsSaving(true);
    setError(null);
    const body = {
      title: data.title,
      category: data.category,
      priority: data.priority,
      body: data.details,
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
        getErrorMessage(
          caught,
          "Could not publish the announcement. Please try again.",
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
        className="max-h-[90svh] w-full max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-lg"
      >
        <DialogHeader className="gap-1 border-b border-outline-variant px-4 py-4 text-left sm:px-6 sm:py-5">
          <DialogTitle className="font-heading text-base font-bold sm:text-lg">
            {item ? "Edit Important Notice" : "Post Important Announcement"}
          </DialogTitle>
          <DialogDescription className="text-[11px] text-on-surface-variant sm:text-xs">
            Published notices are visible to all donors in their dashboard.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col overflow-y-auto">
          <div className="grid grid-cols-1 gap-2.5 px-3.5 py-3.5 sm:grid-cols-2 sm:gap-3 sm:px-4 sm:py-4 lg:px-5">
            <label className="flex flex-col gap-1 sm:col-span-2 sm:gap-1.5">
              <span className="text-[11px] font-semibold text-foreground sm:text-xs">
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
                {ANNOUNCEMENT_CATEGORIES.map((category) => (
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
                {ANNOUNCEMENT_PRIORITIES.map((priority) => (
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
export function VolunteersImportantAnnouncements() {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [archiving, setArchiving] = useState<Announcement | null>(null);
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
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[11px] font-semibold text-foreground transition-colors hover:bg-surface-low sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs"
            >
              <Megaphone className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
              Camp Announcements
            </Link>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
                setNotice(null);
              }}
              className="pulse-btn inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] font-semibold sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs"
            >
              <PlusCircle className="size-3.5 sm:size-4" aria-hidden="true" />
              New Important Notice
            </button>
          </>
        }
      />

      <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-0.5 text-[10px] font-semibold text-primary sm:px-3 sm:py-1 sm:text-[11px]">
        <Bell className="size-3.5" aria-hidden="true" />
        Important Community Updates
      </p>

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
              className="pulse-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs"
            >
              <PlusCircle className="size-3.5 sm:size-4" aria-hidden="true" />
              New Important Notice
            </button>
          }
        />
      ) : (
        <section className="grid grid-cols-1 gap-2.5 sm:gap-3 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className={`${dashboardCardClass} flex h-full flex-col gap-2 p-3 sm:gap-2.5 sm:p-4 lg:p-5`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <StatusBadge
                    status={item.priority}
                    className="px-2 py-0.5 text-[10px]"
                  />
                  <span className="rounded-full border border-outline-variant bg-surface-low px-2 py-0.5 text-[10px] font-semibold text-foreground sm:px-2.5 sm:py-1 sm:text-[11px]">
                    {announcementCategoryLabel(item.category)}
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
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-[11px] font-semibold text-foreground hover:bg-surface-low sm:h-8 sm:text-xs"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setArchiving(item)}
                    aria-label={`Archive notice ${item.title}`}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-danger/25 bg-danger/5 px-2.5 text-[11px] font-semibold text-danger hover:bg-danger/10 sm:h-8 sm:text-xs"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Archive
                  </button>
                </div>
              </div>

              <h2 className="font-heading text-sm font-bold text-foreground sm:text-base lg:text-lg">
                {item.title || "Untitled notice"}
              </h2>
              {item.details && (
                <p className="text-xs leading-relaxed text-on-surface-variant lg:text-sm">
                  {item.details}
                </p>
              )}
              <p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-outline-variant pt-2 text-[10px] text-on-surface-variant sm:pt-2.5 sm:text-[11px]">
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
