"use client";

import {
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";
import { useState } from "react";

import { updateProfile } from "@/lib/api/Dashboard_Api";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  dashboardCardClass,
  dashboardInputClass,
  dashboardSelectClass,
  dashboardTextareaClass,
  getErrorMessage,
} from "../Dashboards/DashboardUi";

import type { PersonalDetails } from "@/lib/types/user-profile";
import { firstErrorMessage } from "@/lib/validation/form";
import {
  personalDetailsSchema,
} from "@/lib/validation/shared/personal-details";

const EMPTY_DETAILS: PersonalDetails = {
  profession: "",
  organization: "",
  dateOfBirth: "",
  gender: "Male",
  emergencyContact: "",
  nationalId: "",
  presentAddress: "",
  permanentAddress: "",
  bio: "",
};

const DETAIL_FIELDS: { key: keyof PersonalDetails; label: string }[] = [
  { key: "profession", label: "Profession / Occupation" },
  { key: "organization", label: "Workplace / Institution" },
  { key: "dateOfBirth", label: "Date of Birth" },
  { key: "gender", label: "Gender" },
  { key: "emergencyContact", label: "Emergency Contact" },
  { key: "nationalId", label: "National / Student ID" },
  { key: "presentAddress", label: "Present Address" },
  { key: "permanentAddress", label: "Permanent Address" },
  { key: "bio", label: "Short Bio / Donor Note" },
];

function DetailField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-foreground">
        {label}
        {required && <span className="ml-0.5 text-danger">*</span>}
      </span>
      {children}
    </label>
  );
}

function PersonalDetailsForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: PersonalDetails;
  onSave: (details: PersonalDetails) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<PersonalDetails>(initial);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function setField<K extends keyof PersonalDetails>(
    key: K,
    value: PersonalDetails[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const parsed = personalDetailsSchema.safeParse(form);
    if (!parsed.success) {
      setError(firstErrorMessage(parsed.error));
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      await onSave(parsed.data);
    } catch (caught) {
      setError(
        getErrorMessage(
          caught,
          "Could not save personal details. Please try again.",
        ),
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col">
      <DialogHeader className="gap-1 border-b border-outline-variant px-5 py-4 text-left sm:px-6">
        <DialogTitle className="font-heading text-lg font-bold">
          {initial.profession ? "Edit Personal Details" : "Add Personal Details"}
        </DialogTitle>
        <DialogDescription className="text-xs leading-relaxed text-on-surface-variant">
          Optional profile information. Only you can see these details.
        </DialogDescription>
      </DialogHeader>

      <div className="grid max-h-[62svh] grid-cols-1 gap-4 overflow-y-auto p-5 sm:grid-cols-2 sm:p-6">
        <DetailField label="Profession / Occupation" required>
          <input
            type="text"
            autoComplete="organization-title"
            placeholder="e.g. Student, Engineer, Doctor"
            value={form.profession}
            onChange={(event) => setField("profession", event.target.value)}
            className={dashboardInputClass}
          />
        </DetailField>

        <DetailField label="Workplace / Institution">
          <input
            type="text"
            autoComplete="organization"
            placeholder="e.g. Dhaka Medical College"
            value={form.organization}
            onChange={(event) => setField("organization", event.target.value)}
            className={dashboardInputClass}
          />
        </DetailField>

        <DetailField label="Date of Birth" required>
          <input
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            value={form.dateOfBirth}
            onChange={(event) => setField("dateOfBirth", event.target.value)}
            className={dashboardInputClass}
          />
        </DetailField>

        <DetailField label="Gender">
          <select
            value={form.gender}
            onChange={(event) => setField("gender", event.target.value)}
            className={dashboardSelectClass}
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
        </DetailField>

        <DetailField label="Emergency Contact Number" required>
          <input
            type="tel"
            autoComplete="tel"
            placeholder="+880 1XXX-XXXXXX"
            value={form.emergencyContact}
            onChange={(event) =>
              setField("emergencyContact", event.target.value)
            }
            className={dashboardInputClass}
          />
        </DetailField>

        <DetailField label="National ID / Student ID">
          <input
            type="text"
            placeholder="Optional verification ID"
            value={form.nationalId}
            onChange={(event) => setField("nationalId", event.target.value)}
            className={dashboardInputClass}
          />
        </DetailField>

        <div className="sm:col-span-2">
          <DetailField label="Present Address" required>
            <input
              type="text"
              autoComplete="street-address"
              placeholder="House, Road, Area, District"
              value={form.presentAddress}
              onChange={(event) =>
                setField("presentAddress", event.target.value)
              }
              className={dashboardInputClass}
            />
          </DetailField>
        </div>

        <div className="sm:col-span-2">
          <DetailField label="Permanent Address">
            <input
              type="text"
              placeholder="Village/Ward, Upazila, District"
              value={form.permanentAddress}
              onChange={(event) =>
                setField("permanentAddress", event.target.value)
              }
              className={dashboardInputClass}
            />
          </DetailField>
        </div>

        <div className="sm:col-span-2">
          <DetailField label="Short Bio / Donor Note">
            <textarea
              rows={3}
              placeholder="Share your preferred donation hours or hospital proximity..."
              value={form.bio}
              onChange={(event) => setField("bio", event.target.value)}
              className={dashboardTextareaClass}
            />
          </DetailField>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-danger/25 bg-danger/10 px-3 py-2 text-xs font-medium text-danger sm:col-span-2"
          >
            {error}
          </p>
        )}
      </div>

      <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2 rounded-b-2xl border-t border-outline-variant bg-surface-low px-5 py-4 sm:px-6">
        <button
          type="button"
          disabled={isSaving}
          onClick={onCancel}
          className="inline-flex h-10 items-center justify-center rounded-lg border border-outline-variant bg-surface-lowest px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-container disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="pulse-btn inline-flex h-10 items-center justify-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <BadgeCheck className="size-4" aria-hidden="true" />
          )}
          {isSaving ? "Saving..." : "Save Details"}
        </button>
      </DialogFooter>
    </form>
  );
}

export function PersonalDetailsCard({
  initialDetails = null,
  onSaved,
}: {
  initialDetails?: PersonalDetails | null;
  onSaved?: () => void;
}) {
  const [details, setDetails] = useState<PersonalDetails | null>(
    () => initialDetails,
  );
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Saves through the profile endpoint so admins can see these details on the
  // read-only User Info page, not just in this browser session.
  async function handleSave(next: PersonalDetails) {
    const saved = await updateProfile({ personalDetails: next });
    setDetails(saved.personalDetails ?? next);
    setOpen(false);
    setNotice("Personal details saved.");
    onSaved?.();
  }

  return (
    <section className={`${dashboardCardClass} flex flex-col gap-4 p-5 sm:p-6`}>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-container text-primary">
            <Briefcase className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-heading text-base font-bold text-foreground">
              Personal &amp; Additional Details
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
              Add your profession, date of birth, addresses, and emergency
              contact. These details stay private.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setNotice(null);
            setOpen(true);
          }}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-surface-low sm:self-auto"
        >
          {details ? (
            <Pencil className="size-3.5" aria-hidden="true" />
          ) : (
            <Plus className="size-3.5" aria-hidden="true" />
          )}
          {details ? "Edit Details" : "Add Details"}
        </button>
      </div>

      {notice && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg border border-success/25 bg-success-container px-3 py-2 text-xs font-medium text-on-success-container"
        >
          <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}

      {details ? (
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-outline-variant pt-4 sm:grid-cols-2">
          {DETAIL_FIELDS.map(({ key, label }) => (
            <div key={key} className="min-w-0">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
                {label}
              </dt>
              <dd className="mt-0.5 text-sm break-words text-foreground">
                {details[key] || "Not provided"}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <div className="flex items-start gap-2 rounded-lg border border-dashed border-outline-variant bg-surface-low px-3.5 py-3 text-xs leading-relaxed text-on-surface-variant">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          No additional details yet. Add them to help volunteers coordinate with
          you during emergencies.
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="w-full max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-2xl"
        >
          <PersonalDetailsForm
            initial={details ?? EMPTY_DETAILS}
            onSave={handleSave}
            onCancel={() => setOpen(false)}
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close personal details"
            className="absolute top-3 right-3 grid size-8 place-items-center rounded-md text-on-surface-variant transition-colors hover:bg-surface-low hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </DialogContent>
      </Dialog>
    </section>
  );
}
