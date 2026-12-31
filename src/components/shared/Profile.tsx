"use client";

import {
  BadgeCheck,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Pencil,
  Save,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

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
import { uploadAvatar } from "@/features/auth/uploads";
import { useApiQuery } from "@/hooks/useApiQuery";
import {
  getProfile,
  updateProfile,
} from "@/lib/api/Dashboard_Api";
import { authClient } from "@/lib/auth/client";
import { BLOOD_GROUPS } from "@/lib/constants/blood";
import {
  getDistrictById,
  getDistrictByName,
} from "@/lib/constants/districts";
import {
  getUpazilaById,
  getUpazilaByName,
} from "@/lib/constants/upazilas";
import { getInitials } from "@/lib/constants/roles";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/lib/types/user-profile";
import { firstErrorMessage } from "@/lib/validation/form";
import {
  profileSchema,
  type ProfileForm,
} from "@/lib/validation/shared/profile";

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

// Shared field wrapper: keeps labels/inputs aligned and screen-reader friendly.
function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 sm:gap-1.5">
      <span className="text-[11px] font-semibold text-foreground sm:text-xs">{label}</span>
      {children}
      {hint && (
        <span className="text-[10px] leading-snug text-on-surface-variant sm:text-[11px] sm:leading-relaxed">
          {hint}
        </span>
      )}
    </label>
  );
}

// Converts saved display names back to stable ids for the dependent selects.
const toFormState = (profile: UserProfile): ProfileForm => {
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
    donorSearchConsent: profile.donorSearchConsent === true,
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
  const [form, setForm] = useState<ProfileForm>(() => toFormState(profile));
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Release the local preview object URL when it changes or the form unmounts.
  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  function setField<K extends keyof ProfileForm>(
    key: K,
    value: ProfileForm[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setNotice(null);
  }

  function handleCancel() {
    setForm(toFormState(profile));
    setAvatarFile(null);
    setAvatarPreview(null);
    setFormError(null);
    setIsEditing(false);
  }

  // Validates the picked image locally and previews it right away; the actual
  // ImageBB upload runs through our backend proxy when the form is saved.
  function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!AVATAR_TYPES.includes(file.type)) {
      setFormError("Only JPG, PNG or WebP images are allowed.");
      setNotice(null);
      event.target.value = "";
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setFormError("Avatar image must be 2 MB or smaller.");
      setNotice(null);
      event.target.value = "";
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setFormError(null);
    setNotice(null);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) {
      setFormError(firstErrorMessage(parsed.error));
      setNotice(null);
      return;
    }
    const data = parsed.data;

    setIsSaving(true);
    setFormError(null);
    try {
      // Upload the new avatar first; the backend stores the hosted URL on the
      // auth user, so the following profile PATCH does not send avatarUrl.
      if (avatarFile) {
        const uploadedUrl = await uploadAvatar(avatarFile);
        setForm((previous) => ({ ...previous, avatarUrl: uploadedUrl }));
        setAvatarFile(null);
        setAvatarPreview(null);
      }

      await updateProfile({
        name: data.name,
        bloodGroup: data.bloodGroup,
        lastDonationDate: data.lastDonationDate,
        phone: data.phone,
        donorAvailability: data.donorAvailability,
        district: getDistrictById(data.districtId)?.name ?? "",
        upazila: getUpazilaById(data.upazilaId)?.name ?? "",
        donorSearchConsent: data.donorSearchConsent,
      });
      setIsEditing(false);
      setNotice("Profile updated successfully.");
      onSaved();
    } catch (caught) {
      setFormError(
        caught instanceof Error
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
    <form onSubmit={handleSave} noValidate className="flex flex-col gap-3 sm:gap-4 lg:gap-5">
      {/* Identity summary card */}
      <section
        className={`${dashboardCardClass} flex flex-col justify-between gap-2.5 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4 lg:p-5`}
      >
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
          <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border border-outline-variant bg-primary text-base font-bold text-primary-foreground sm:size-16 sm:text-lg">
            {avatarPreview || form.avatarUrl ? (
              // Local blob/remote avatar URLs skip next/image optimization.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarPreview || form.avatarUrl}
                alt={displayName}
                className="size-full object-cover"
              />
            ) : (
              getInitials(displayName)
            )}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h2 className="truncate font-heading text-base font-bold text-foreground sm:text-lg">
                {displayName}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary sm:text-[11px]">
                {profile.bloodGroup || "—"}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-on-surface-variant sm:text-sm">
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
            className="pulse-btn inline-flex w-full items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold sm:w-auto sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            <Pencil className="size-3.5 sm:size-4" aria-hidden="true" />
            Edit Profile
          </button>
        )}
      </section>

      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-lg border border-success/25 bg-success-container px-3 py-2.5 text-xs font-medium text-on-success-container sm:px-4 sm:py-3 sm:text-sm"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}

      {formError && (
        <p
          role="alert"
          className="rounded-lg border border-danger/25 bg-danger/10 px-3 py-2.5 text-xs font-medium text-danger sm:px-4 sm:py-3 sm:text-sm"
        >
          {formError}
        </p>
      )}

      <section className={`${dashboardCardClass} flex flex-col gap-2.5 p-3 sm:gap-3 sm:p-4 lg:p-5`}>
        <div>
          <h3 className="font-heading text-sm font-bold text-foreground sm:text-base">
            Donor Information
          </h3>
          <p className="mt-0.5 text-[11px] text-on-surface-variant sm:text-xs">
            Core identity and location details used for donor matching.
          </p>
        </div>

        {!isEditing ? (
          <dl className="grid grid-cols-2 gap-x-3 gap-y-3 sm:gap-x-6 sm:gap-y-4">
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
              [
                "Registered Donor Search",
                profile.donorSearchConsent
                  ? "Listed — visible to public search"
                  : "Hidden — consent not given",
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className={cn(
                  "min-w-0",
                  label === "Registered Donor Search" && "col-span-2",
                )}
              >
                <dt className="text-[10px] font-semibold tracking-wide text-on-surface-variant uppercase sm:text-[11px]">
                  {label}
                </dt>
                <dd className="mt-0.5 text-xs font-medium break-words text-foreground sm:mt-1 sm:text-sm">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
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
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-outline-variant bg-surface-low p-3 sm:gap-3 sm:p-4">
                <input
                  type="checkbox"
                  checked={form.donorSearchConsent}
                  onChange={(event) =>
                    setField("donorSearchConsent", event.target.checked)
                  }
                  className="mt-0.5 size-4 shrink-0 rounded border-outline-variant accent-[var(--primary)]"
                />
                <span className="flex flex-col gap-0.5 sm:gap-1">
                  <span className="text-xs font-semibold text-foreground sm:text-sm">
                    List my profile in Registered Donor Search
                  </span>
                  <span className="text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
                    Only your name, blood group, district and upazila are shown.
                    Phone and email stay private unless you post on Live
                    Availability with contact sharing enabled.
                  </span>
                </span>
              </label>
            </div>

            <div className="sm:col-span-2">
              <Field
                label="Avatar Photo"
                hint="JPG, PNG or WebP up to 2 MB. Uploaded securely through PulseAid."
              >
                <span className="relative flex items-center">
                  <ImagePlus
                    className="pointer-events-none absolute left-3 size-4 text-on-surface-variant"
                    aria-hidden="true"
                  />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarChange}
                    className={`${dashboardInputClass} py-2 pl-10 text-xs text-on-surface-variant file:mr-3 file:rounded-md file:border-0 file:bg-surface-low file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary`}
                  />
                </span>
              </Field>
            </div>
          </div>
        )}
      </section>

      {isEditing && (
        <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap sm:justify-end">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleCancel}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-4 text-xs font-semibold text-foreground transition-colors hover:bg-surface-low disabled:opacity-50 sm:h-10 sm:gap-2 sm:px-5 sm:text-sm"
          >
            <X className="size-3.5 sm:size-4" aria-hidden="true" />
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="pulse-btn inline-flex h-9 items-center justify-center gap-1.5 px-4 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-65 sm:h-10 sm:gap-2 sm:px-5 sm:text-sm"
          >
            {isSaving ? (
              <Loader2 className="size-3.5 animate-spin sm:size-4" aria-hidden="true" />
            ) : (
              <Save className="size-3.5 sm:size-4" aria-hidden="true" />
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
  const { refetch: refetchSession } = authClient.useSession();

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
        <>
          <ProfileForm
            key={`${query.data.id}:${query.data.email}`}
            profile={query.data}
            onSaved={() => {
              query.refetch();
              // Refresh the shared Better Auth session so the sidebar shows the
              // new avatar/name immediately after saving.
              void refetchSession();
            }}
          />
          <PersonalDetailsCard
            key={`${query.data.id}:details`}
            initialDetails={query.data.personalDetails}
            onSaved={query.refetch}
          />
        </>
      ) : (
        <ErrorState message="Profile data was empty." onRetry={query.refetch} />
      )}
    </>
  );
}
