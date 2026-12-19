"use client";

import {
  BadgeCheck,
  CheckCircle2,
  Loader2,
  Pencil,
  Save,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";

import { PersonalDetailsCard } from "./PersonalDetailsCard";
import {
  dashboardCardClass,
  dashboardInputClass,
  dashboardSelectClass,
  ErrorState,
  LoadingPanel,
  PageHeader,
} from "@/components/Dashboards/DashboardUi";
import { DistrictSelect, UpazilaSelect } from "@/components/shared/LocationSelects";
import { useApiQuery } from "@/hooks/useApiQuery";
import { ApiError } from "@/lib/api/client";
import {
  getProfile,
  updateProfile,
} from "@/lib/api/dashboard";
import { BLOOD_GROUPS } from "@/lib/constants/blood";
import {
  getDistrictById,
  getDistrictByName,
} from "@/lib/constants/districts";
import {
  getUpazilaById,
  getUpazilaByName,
  isValidUpazilaForDistrict,
} from "@/lib/constants/upazilas";
import { getInitials } from "@/lib/constants/roles";
import type { UserProfile } from "@/lib/types/user-profile";

type ProfileFormState = {
  name: string;
  bloodGroup: string;
  lastDonationDate: string;
  phone: string;
  donorAvailability: string;
  districtId: string;
  upazilaId: string;
  avatarUrl: string;
};

// Shared field wrapper: keeps labels/inputs aligned and screen-reader friendly.
function Field({
  label,
  hint,
  children,
  disabled,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-foreground">{label}</span>
      {children}
      {hint && (
        <span className="text-[11px] leading-relaxed text-on-surface-variant">
          {hint}
        </span>
      )}
      {disabled ? null : null}
    </label>
  );
}

// Converts saved display names back to stable ids for the dependent selects.
const toFormState = (profile: UserProfile): ProfileFormState => {
  const savedDistrict = profile.district
    ? getDistrictByName(profile.district)
    : undefined;
  const district = savedDistrict ?? getDistrictByName("Dhaka");
  const upazila = profile.upazila
    ? getUpazilaByName(profile.upazila, district?.id)
    : undefined;
  return {
    name: profile.name,
    bloodGroup: profile.bloodGroup || "A+",
    lastDonationDate: profile.lastDonationDate
      ? profile.lastDonationDate.slice(0, 10)
      : "",
    phone: profile.phone,
    donorAvailability: profile.donorAvailability,
    districtId: district?.id ?? "",
    upazilaId: upazila?.id ?? "",
    avatarUrl: profile.avatarUrl,
  };
};

// Controlled edit form. Parent keys it by profile identity so fresh API data
// always initializes the fields without syncing props into state via effects.
function ProfileForm({
  profile,
  onSaved,
}: {
  profile: UserProfile;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<ProfileFormState>(() => toFormState(profile));
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  function setField<K extends keyof ProfileFormState>(
    key: K,
    value: ProfileFormState[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setNotice(null);
  }

  function handleCancel() {
    setForm(toFormState(profile));
    setFormError(null);
    setIsEditing(false);
  }

  function validate(): string | null {
    if (form.name.trim().length < 2) return "Please enter your full name.";
    if (!form.bloodGroup) return "Please select your blood group.";
    if (form.phone.trim() && !/^[0-9+\-\s]{7,20}$/.test(form.phone.trim())) {
      return "Please enter a valid phone number.";
    }
    if (!form.districtId) return "Please select your district.";
    if (!isValidUpazilaForDistrict(form.districtId, form.upazilaId)) {
      return "Please select a valid upazila for your district.";
    }
    if (
      form.lastDonationDate &&
      new Date(form.lastDonationDate).getTime() > Date.now()
    ) {
      return "Last donation date cannot be in the future.";
    }
    return null;
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const validationError = validate();
    if (validationError) {
      setFormError(validationError);
      setNotice(null);
      return;
    }

    setIsSaving(true);
    setFormError(null);
    try {
      await updateProfile({
        name: form.name.trim(),
        bloodGroup: form.bloodGroup,
        lastDonationDate: form.lastDonationDate,
        phone: form.phone.trim(),
        donorAvailability: form.donorAvailability.trim(),
        district: getDistrictById(form.districtId)?.name ?? "",
        upazila: getUpazilaById(form.upazilaId)?.name ?? "",
        avatarUrl: form.avatarUrl.trim(),
      });
      setIsEditing(false);
      setNotice("Profile updated successfully.");
      onSaved();
    } catch (caught) {
      setFormError(
        caught instanceof ApiError
          ? caught.message
          : "Could not save your profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const displayName = profile.name || "PulseAid donor";
  const maxDate = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={handleSave} noValidate className="flex flex-col gap-5">
      {/* Identity summary card */}
      <section
        className={`${dashboardCardClass} flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center`}
      >
        <div className="flex items-center gap-3.5">
          <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border border-outline-variant bg-primary text-lg font-bold text-primary-foreground">
            {form.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.avatarUrl}
                alt={displayName}
                className="size-full object-cover"
              />
            ) : (
              getInitials(displayName)
            )}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate font-heading text-lg font-bold text-foreground">
                {displayName}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                {profile.bloodGroup || "—"}
              </span>
            </div>
            <p className="mt-0.5 truncate text-sm text-on-surface-variant">
              {profile.email || "Email will appear from your account"}
            </p>
            {profile.isBlocked ? (
              <span className="mt-1 inline-flex rounded-full bg-danger/10 px-2 py-0.5 text-[11px] font-semibold text-danger">
                Blocked — contact support
              </span>
            ) : (
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-success-container px-2 py-0.5 text-[11px] font-semibold text-on-success-container">
                <BadgeCheck className="size-3" aria-hidden="true" />
                Active
              </span>
            )}
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={() => {
              setIsEditing(true);
              setNotice(null);
              setFormError(null);
            }}
            className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
          >
            <Pencil className="size-4" aria-hidden="true" />
            Edit Profile
          </button>
        )}
      </section>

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

      {formError && (
        <p
          role="alert"
          className="rounded-lg border border-danger/25 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
        >
          {formError}
        </p>
      )}

      <section className={`${dashboardCardClass} flex flex-col gap-4 p-5 sm:p-6`}>
        <div>
          <h3 className="font-heading text-base font-bold text-foreground">
            Donor Information
          </h3>
          <p className="mt-0.5 text-xs text-on-surface-variant">
            Core identity and location details used for donor matching.
          </p>
        </div>

        {!isEditing ? (
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            {[
              ["Full Name", profile.name || "—"],
              ["Email Address", profile.email || "—"],
              ["Blood Group", profile.bloodGroup || "—"],
              [
                "Last Donation Date",
                profile.lastDonationDate
                  ? `${profile.lastDonationDate.slice(0, 10)} (self-reported)`
                  : "Not provided",
              ],
              ["Phone Number", profile.phone || "Not provided"],
              ["Donor Availability", profile.donorAvailability || "Not provided"],
              ["District", profile.district || "—"],
              ["Upazila", profile.upazila || "—"],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
                  {label}
                </dt>
                <dd className="mt-1 text-sm font-medium break-words text-foreground">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full Name">
              <input
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={(event) => setField("name", event.target.value)}
                className={dashboardInputClass}
              />
            </Field>

            <Field
              label="Email Address"
              hint="Email address cannot be changed here."
            >
              <input
                type="email"
                value={profile.email}
                readOnly
                aria-readonly="true"
                className={`${dashboardInputClass} cursor-not-allowed bg-surface-low text-on-surface-variant`}
              />
            </Field>

            <Field label="Blood Group">
              <select
                value={form.bloodGroup}
                onChange={(event) => setField("bloodGroup", event.target.value)}
                className={dashboardSelectClass}
              >
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="Last Donation Date"
              hint="Self-reported; verified donation history stays separate."
            >
              <input
                type="date"
                max={maxDate}
                value={form.lastDonationDate}
                onChange={(event) =>
                  setField("lastDonationDate", event.target.value)
                }
                className={dashboardInputClass}
              />
            </Field>

            <Field label="Phone Number">
              <input
                type="tel"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
                value={form.phone}
                onChange={(event) => setField("phone", event.target.value)}
                className={dashboardInputClass}
              />
            </Field>

            <Field label="Donor Availability">
              <input
                type="text"
                placeholder="e.g., Available on weekends"
                value={form.donorAvailability}
                onChange={(event) =>
                  setField("donorAvailability", event.target.value)
                }
                className={dashboardInputClass}
              />
            </Field>

            <Field label="District">
              <DistrictSelect
                value={form.districtId}
                onChange={(nextDistrictId) => {
                  setField("districtId", nextDistrictId);
                  setField("upazilaId", "");
                }}
                placeholder="Select district"
                className={dashboardSelectClass}
              />
            </Field>

            <Field label="Upazila">
              <UpazilaSelect
                districtId={form.districtId}
                value={form.upazilaId}
                onChange={(nextUpazilaId) => setField("upazilaId", nextUpazilaId)}
                placeholder="Select upazila"
                className={dashboardSelectClass}
              />
            </Field>

            <div className="sm:col-span-2">
              <Field
                label="Avatar Image Path / URL"
                hint="Direct external uploads should go through the backend avatar proxy."
              >
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.avatarUrl}
                  onChange={(event) => setField("avatarUrl", event.target.value)}
                  className={dashboardInputClass}
                />
              </Field>
            </div>
          </div>
        )}
      </section>

      {isEditing && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleCancel}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low disabled:opacity-50"
          >
            <X className="size-4" aria-hidden="true" />
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="pulse-btn inline-flex h-10 items-center justify-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      )}
    </form>
  );
}

export function ProfilePage() {
  const query = useApiQuery("profile:me", getProfile);

  return (
    <>
      <PageHeader
        icon={UserRound}
        title="My Profile"
        description="Manage your personal donor information, location, and donation eligibility."
      />

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={5} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : query.data ? (
        <ProfileForm
          key={`${query.data.id}:${query.data.email}`}
          profile={query.data}
          onSaved={query.refetch}
        />
      ) : (
        <ErrorState message="Profile data was empty." onRetry={query.refetch} />
      )}

      <PersonalDetailsCard />
    </>
  );
}
