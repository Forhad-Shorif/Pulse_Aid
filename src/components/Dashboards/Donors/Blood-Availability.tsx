"use client";

import {
  CalendarClock,
  Eye,
  EyeOff,
  Mail,
  MapPin,
  Pause,
  Pencil,
  Phone,
  Play,
  Plus,
  Radio,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { DistrictSelect, UpazilaSelect } from "@/components/shared/LocationSelects";
import { clearApiQueryCache, useApiQuery } from "@/hooks/useApiQuery";
import {
  createAvailability,
  deleteAvailability,
  getMyAvailability,
  updateAvailability,
} from "@/lib/api/Dashboard_Api";
import { BLOOD_GROUPS } from "@/lib/constants/blood";
import {
  getDistrictById,
  getDistrictByName,
} from "@/lib/constants/districts";
import {
  getUpazilaById,
  getUpazilaByName,
} from "@/lib/constants/upazilas";
import type { AvailabilityPost } from "@/lib/types/availability";
import { buildAddressText } from "@/lib/utils/address";
import {
  availabilitySchema,
  type AvailabilityForm,
} from "@/lib/validation/donor/availability";
import { firstErrorMessage } from "@/lib/validation/form";
import { showToast } from "@/lib/utils/toast";

import {
  ConfirmDialog,
  dashboardCardClass,
  dashboardInputClass,
  dashboardSelectClass,
  dashboardTextareaClass,
  EmptyState,
  ErrorState,
  getErrorMessage,
  LoadingPanel,
  StatusBadge,
} from "@/components/Dashboards/DashboardUi";

const DEFAULT_DISTRICT_ID = getDistrictByName("Dhaka")?.id ?? "";

const EMPTY_FORM: AvailabilityForm = {
  bloodGroup: "O+",
  availableTime: "",
  districtId: DEFAULT_DISTRICT_ID,
  upazilaId: "",
  area: "",
  phone: "",
  email: "",
  note: "",
  consentToShowContact: false,
};

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1 sm:gap-1.5 ${className ?? ""}`}>
      <span className="text-[11px] font-semibold text-foreground sm:text-xs">{label}</span>
      {children}
    </label>
  );
}

function AvailabilityForm({
  initial,
  isEditing,
  onSave,
  onCancel,
}: {
  initial: AvailabilityForm;
  isEditing: boolean;
  onSave: (values: AvailabilityForm) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<AvailabilityForm>(initial);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function setField<K extends keyof AvailabilityForm>(
    key: K,
    value: AvailabilityForm[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  // A new district invalidates the previous upazila id, so reset it before the
  // user picks from the newly filtered upazila list.
  function handleDistrictChange(nextDistrictId: string) {
    setForm((previous) => ({
      ...previous,
      districtId: nextDistrictId,
      upazilaId: "",
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const parsed = availabilitySchema.safeParse(form);
    if (!parsed.success) {
      setError(firstErrorMessage(parsed.error));
      return;
    }
    const payload = parsed.data;

    setError(null);
    setIsSaving(true);
    try {
      await onSave(payload);
    } catch (caught) {
      setError(
        getErrorMessage(
          caught,
          "Could not save this availability post. Please try again.",
        ),
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col">
      <DialogHeader className="gap-1 border-b border-outline-variant px-4 py-4 text-left sm:px-6">
        <DialogTitle className="font-heading text-base font-bold sm:text-lg">
          {isEditing ? "Edit Blood Availability" : "Post Blood Availability"}
        </DialogTitle>
        <DialogDescription className="text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
          Nearby patients can contact you directly by phone or email.
        </DialogDescription>
      </DialogHeader>

      <div className="grid max-h-[62svh] grid-cols-1 gap-3 overflow-y-auto p-3.5 sm:grid-cols-2 sm:gap-3.5 sm:p-5">
        <Field label="Blood Group">
          <select
            value={form.bloodGroup}
            onChange={(event) => setField("bloodGroup", event.target.value)}
            className={`${dashboardSelectClass} font-mono`}
          >
            {BLOOD_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Available Time">
          <input
            type="text"
            placeholder="e.g. Today – 25 Dec (Anytime)"
            value={form.availableTime}
            onChange={(event) => setField("availableTime", event.target.value)}
            className={dashboardInputClass}
          />
        </Field>

        <Field label="District">
          <DistrictSelect
            value={form.districtId}
            onChange={handleDistrictChange}
            className={dashboardSelectClass}
          />
        </Field>

        <Field label="Upazila / Thana">
          <UpazilaSelect
            districtId={form.districtId}
            value={form.upazilaId}
            onChange={(nextUpazilaId) => setField("upazilaId", nextUpazilaId)}
            placeholder="Select upazila"
            className={dashboardSelectClass}
          />
        </Field>

        <Field
          label="Specific Area / Nearby Landmark"
          className="sm:col-span-2"
        >
          <input
            type="text"
            placeholder="e.g. Near Science Lab / Dhanmondi 27"
            value={form.area}
            onChange={(event) => setField("area", event.target.value)}
            className={dashboardInputClass}
          />
        </Field>

        <Field label="Phone / WhatsApp Number">
          <input
            type="tel"
            placeholder="+880 17XX-XXXXXX"
            value={form.phone}
            onChange={(event) => setField("phone", event.target.value)}
            className={dashboardInputClass}
          />
        </Field>

        <Field label="Direct Email Address">
          <input
            type="email"
            placeholder="forhadshrif@gmail.com"
            value={form.email}
            onChange={(event) => setField("email", event.target.value)}
            className={dashboardInputClass}
          />
        </Field>

        <Field label="Short Note for Patients" className="sm:col-span-2">
          <textarea
            rows={3}
            placeholder="e.g. Can reach DMCH or Square Hospital within 20 mins."
            value={form.note}
            onChange={(event) => setField("note", event.target.value)}
            className={dashboardTextareaClass}
          />
        </Field>

        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-outline-variant bg-surface-low p-3 sm:col-span-2">
          <input
            type="checkbox"
            checked={form.consentToShowContact}
            onChange={(event) =>
              setField("consentToShowContact", event.target.checked)
            }
            className="mt-0.5 size-4 shrink-0 rounded border-outline-variant accent-[var(--primary)]"
          />
          <span className="text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
            <span className="block font-semibold text-foreground">
              Show my phone and email in the public live availability directory
            </span>
            Off by default. Without this consent your post stays private to your
            dashboard and patients cannot see it.
          </span>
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
          onClick={onCancel}
          className="inline-flex h-9 items-center justify-center rounded-lg border border-outline-variant bg-surface-lowest px-3 text-xs font-semibold text-foreground transition-colors hover:bg-surface-container sm:h-10 sm:px-4 sm:text-sm"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="pulse-btn inline-flex h-9 items-center justify-center gap-1.5 px-3.5 text-xs font-semibold disabled:opacity-60 sm:h-10 sm:gap-2 sm:px-5 sm:text-sm"
        >
          <Radio className="size-3.5 sm:size-4" aria-hidden="true" />
          {isSaving
            ? "Saving..."
            : isEditing
              ? "Save Changes"
              : "Publish Availability"}
        </button>
      </DialogFooter>
    </form>
  );
}

// Maps a saved post back to form ids; district/upazila names resolve through
// the shared datasets so editing never sends a mismatched pair.
function postToFormValues(post: AvailabilityPost): AvailabilityForm {
  const district = getDistrictByName(post.district);
  const districtId = district?.id ?? DEFAULT_DISTRICT_ID;
  const upazila = getUpazilaByName(post.upazila, districtId);
  return {
    bloodGroup: post.bloodGroup,
    availableTime: post.availableTime,
    districtId,
    upazilaId: upazila?.id ?? "",
    area: post.area,
    phone: post.phone,
    email: post.email,
    note: post.note,
    consentToShowContact: post.consentToShowContact,
  };
}

export function BloodAvailabilitySection() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<AvailabilityPost | null>(null);
  const [deletingPost, setDeletingPost] = useState<AvailabilityPost | null>(
    null,
  );
  const [notice, setNotice] = useState<string | null>(null);

  const query = useApiQuery("my-availability", (signal) =>
    getMyAvailability(signal),
  );
  const posts = query.data ?? [];

  // Reloads the owner list after a mutation and clears cached public pages so
  // new, paused, or withdrawn posts update on the next view.
  function refreshPosts() {
    clearApiQueryCache();
    query.refetch();
  }

  function openCreate() {
    setEditingPost(null);
    setNotice(null);
    setFormOpen(true);
  }

  function openEdit(post: AvailabilityPost) {
    setEditingPost(post);
    setNotice(null);
    setFormOpen(true);
  }

  async function handleSave(values: AvailabilityForm) {
    const body = {
      bloodGroup: values.bloodGroup,
      availableTime: values.availableTime,
      district: getDistrictById(values.districtId)?.name ?? "",
      upazila: getUpazilaById(values.upazilaId)?.name ?? "",
      area: values.area,
      phone: values.phone,
      email: values.email,
      note: values.note,
      consentToShowContact: values.consentToShowContact,
    };

    if (editingPost) {
      await updateAvailability(editingPost.id, body);
      setNotice("Availability post updated.");
    } else {
      await createAvailability(body);
      setNotice("Availability post published.");
    }
    refreshPosts();
    setFormOpen(false);
    setEditingPost(null);
  }

  async function togglePost(post: AvailabilityPost) {
    const nextStatus = post.status === "active" ? "paused" : "active";
    try {
      await updateAvailability(post.id, { status: nextStatus });
      refreshPosts();
      setNotice(
        nextStatus === "paused"
          ? "Availability post paused and hidden from public results."
          : "Availability post resumed.",
      );
    } catch (caught) {
      showToast.error(
        getErrorMessage(caught, "Could not update this availability post."),
      );
    }
  }

  async function deletePost() {
    if (!deletingPost) return;
    const target = deletingPost;
    try {
      await deleteAvailability(target.id);
      refreshPosts();
      setNotice("Availability post removed.");
      setDeletingPost(null);
    } catch (caught) {
      showToast.error(
        getErrorMessage(caught, "Could not remove this availability post."),
      );
    }
  }

  return (
    <section className="flex flex-col gap-2.5 border-t border-outline-variant pt-3 sm:gap-3 sm:pt-4 lg:gap-4 lg:pt-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end sm:gap-3">
        <div>
          <h2 className="font-heading text-sm font-bold text-foreground sm:text-lg lg:text-xl">
            My Blood Availability Posts
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
            Let nearby patients find your area and contact you directly. Posts
            stay private until you turn on public contact visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:h-auto sm:px-4 sm:py-2.5 sm:self-auto"
        >
          <Plus className="size-3.5 sm:size-4" aria-hidden="true" />
          Post I Can Donate
        </button>
      </div>

      {notice && (
        <p
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-success/25 bg-success-container px-3 py-2 text-[11px] font-medium text-on-success-container sm:text-xs"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss availability notice"
            className="grid size-7 shrink-0 place-items-center rounded transition-colors hover:bg-success/15"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </p>
      )}

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={3} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : posts.length === 0 ? (
        <EmptyState
          title="No availability posts yet"
          description="Publish your blood group, area, and available window so nearby patients can reach you during an emergency."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="pulse-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs"
            >
              <Plus className="size-3.5 sm:size-4" aria-hidden="true" />
              Post I Can Donate
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:gap-3 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.id}
              className={`${dashboardCardClass} flex h-full flex-col justify-between gap-2.5 p-3 sm:gap-3 sm:p-4 lg:p-5`}
            >
              <div className="flex flex-col gap-2 sm:gap-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 font-mono text-xs font-bold text-primary sm:size-10">
                      {post.bloodGroup}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-heading text-xs font-bold text-foreground sm:text-sm">
                        {[post.district, post.upazila].filter(Boolean).join(", ")}
                      </h3>
                      <p className="truncate text-[11px] text-on-surface-variant">
                        {post.area || "Area not shared"}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={post.status} className="px-2 py-0.5 text-[10px]" />
                </div>

                <div className="flex flex-col gap-1 text-[11px] text-on-surface-variant sm:gap-1.5 sm:text-xs">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock className="size-3.5 shrink-0" aria-hidden="true" />
                    {post.availableTime}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                    {buildAddressText(post.area, post.upazila, post.district)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                    {post.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5 break-all">
                    <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                    {post.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    {post.consentToShowContact ? (
                      <Eye className="size-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <EyeOff className="size-3.5 shrink-0" aria-hidden="true" />
                    )}
                    {post.consentToShowContact
                      ? "Visible in the public live directory"
                      : "Hidden from public directory (consent off)"}
                  </span>
                </div>

                {post.note && (
                  <p className="rounded-lg bg-surface-low px-3 py-2 text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
                    {post.note}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-1.5 border-t border-outline-variant pt-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-end sm:gap-2 sm:pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2 text-[11px] font-semibold text-foreground transition-colors hover:bg-surface-low sm:h-8 sm:gap-1.5 sm:px-3 sm:text-xs"
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => togglePost(post)}
                  className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2 text-[11px] font-semibold text-foreground transition-colors hover:bg-surface-low sm:h-8 sm:gap-1.5 sm:px-3 sm:text-xs"
                >
                  {post.status === "active" ? (
                    <Pause className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="size-3.5" aria-hidden="true" />
                  )}
                  {post.status === "active" ? "Pause" : "Resume"}
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingPost(post)}
                  className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-danger/25 bg-danger/5 px-2 text-[11px] font-semibold text-danger transition-colors hover:bg-danger/10 sm:h-8 sm:gap-1.5 sm:px-3 sm:text-xs"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent
          showCloseButton={false}
          className="w-full max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-xl"
        >
          <AvailabilityForm
            key={editingPost?.id ?? "new"}
            initial={
              editingPost ? postToFormValues(editingPost) : EMPTY_FORM
            }
            isEditing={Boolean(editingPost)}
            onSave={handleSave}
            onCancel={() => setFormOpen(false)}
          />
          <button
            type="button"
            onClick={() => setFormOpen(false)}
            aria-label="Close availability form"
            className="absolute top-3 right-3 grid size-8 place-items-center rounded-md text-on-surface-variant transition-colors hover:bg-surface-low hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deletingPost)}
        onOpenChange={(open) => {
          if (!open) setDeletingPost(null);
        }}
        title="Delete availability post?"
        description="This permanently removes the post from your dashboard and the public live directory. You can publish a new one anytime."
        confirmLabel="Delete Post"
        onConfirm={deletePost}
      />
    </section>
  );
}
