"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Lock,
  PlusCircle,
  Send,
  ShieldAlert,
} from "lucide-react";
import { useState } from "react";

import {
  dashboardCardClass,
  dashboardInputClass,
  dashboardSelectClass,
  dashboardTextareaClass,
  ErrorState,
  LoadingPanel,
  PageHeader,
} from "@/components/Dashboards/DashboardUi";
import { DistrictSelect, UpazilaSelect } from "@/components/shared/LocationSelects";
import { useApiQuery } from "@/hooks/useApiQuery";
import { ApiError } from "@/lib/api/client";
import {
  createBloodRequest,
  getProfile,
} from "@/lib/api/Dashboard_Api";
import { BLOOD_GROUPS } from "@/lib/constants/blood";
import {
  getDistrictById,
  getDistrictByName,
} from "@/lib/constants/districts";
import {
  getUpazilaById,
  isValidUpazilaForDistrict,
} from "@/lib/constants/upazilas";
import type { UserProfile } from "@/lib/types/user-profile";

type RequestFormState = {
  recipientName: string;
  bloodGroup: string;
  districtId: string;
  upazilaId: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
};

const EMPTY_FORM: RequestFormState = {
  recipientName: "",
  bloodGroup: "A+",
  districtId: getDistrictByName("Dhaka")?.id ?? "",
  upazilaId: "",
  hospitalName: "",
  fullAddress: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

// Field wrapper shared by the create form.
function FormField({
  label,
  required = true,
  children,
  className = "",
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-semibold text-foreground">
        {label}
        {required && <span className="ml-0.5 text-danger">*</span>}
      </span>
      {children}
    </label>
  );
}

function CreateRequestForm({ profile }: { profile: UserProfile }) {
  const [form, setForm] = useState<RequestFormState>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof RequestFormState, string>>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [created, setCreated] = useState(false);

  function setField<K extends keyof RequestFormState>(
    key: K,
    value: RequestFormState[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setFieldErrors((previous) => ({ ...previous, [key]: undefined }));
    setCreated(false);
  }

  function validate(): boolean {
    const errors: Partial<Record<keyof RequestFormState, string>> = {};

    if (form.recipientName.trim().length < 2) {
      errors.recipientName = "Enter the recipient's full name.";
    }
    if (!form.bloodGroup) errors.bloodGroup = "Select a blood group.";
    if (!form.districtId) {
      errors.districtId = "Select a district.";
    }
    if (!form.upazilaId) {
      errors.upazilaId = "Select an upazila.";
    } else if (!isValidUpazilaForDistrict(form.districtId, form.upazilaId)) {
      errors.upazilaId = "Select an upazila from the chosen district.";
    }
    if (form.hospitalName.trim().length < 2) {
      errors.hospitalName = "Enter the hospital or clinic name.";
    }
    if (form.fullAddress.trim().length < 6) {
      errors.fullAddress = "Enter the full hospital address.";
    }
    if (!form.donationDate) {
      errors.donationDate = "Select the donation date.";
    } else if (
      new Date(`${form.donationDate}T00:00:00+06:00`).getTime() <
      new Date(
        `${new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" })}T00:00:00+06:00`,
      ).getTime()
    ) {
      errors.donationDate = "Donation date cannot be in the past.";
    }
    if (!form.donationTime) {
      errors.donationTime = "Select the donation time.";
    }
    if (form.requestMessage.trim().length < 10) {
      errors.requestMessage = "Describe the request in at least 10 characters.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await createBloodRequest({
        recipientName: form.recipientName.trim(),
        bloodGroup: form.bloodGroup,
        recipientDistrict: getDistrictById(form.districtId)?.name ?? "",
        recipientUpazila: getUpazilaById(form.upazilaId)?.name ?? "",
        hospitalName: form.hospitalName.trim(),
        fullAddress: form.fullAddress.trim(),
        donationDate: form.donationDate,
        donationTime: form.donationTime,
        requestMessage: form.requestMessage.trim(),
      });
      setCreated(true);
      setForm(EMPTY_FORM);
      setFieldErrors({});
    } catch (caught) {
      setSubmitError(
        caught instanceof ApiError
          ? caught.message
          : "Could not create the request. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const minDate = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Dhaka",
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {profile.isBlocked && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-danger/25 bg-danger/5 p-4"
        >
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden="true" />
          <div>
            <p className="font-heading text-sm font-bold text-foreground">
              Account Blocked — Request Creation Disabled
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
              Blocked donors cannot create new blood donation requests. Please
              contact an administrator if you believe this is a mistake.
            </p>
          </div>
        </div>
      )}

      {created && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col justify-between gap-3 rounded-xl border border-success/25 bg-success-container p-4 sm:flex-row sm:items-center"
        >
          <p className="flex items-center gap-2 text-sm font-medium text-on-success-container">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            Donation request created with Pending status.
          </p>
          <Link
            href="/dashboard/donors/my-donation-requests"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-surface-lowest px-3.5 py-2 text-xs font-semibold text-on-success-container hover:bg-surface-low"
          >
            View My Requests
          </Link>
        </div>
      )}

      <section className={`${dashboardCardClass} flex flex-col gap-4 p-5 sm:p-6`}>
        <div>
          <h2 className="font-heading text-base font-bold text-foreground">
            Requester Details
          </h2>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-on-surface-variant">
            <Lock className="size-3.5" aria-hidden="true" />
            Taken from your signed-in profile. These fields cannot be edited here.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Requester Name" required={false}>
            <input
              type="text"
              value={profile.name}
              readOnly
              aria-readonly="true"
              className={`${dashboardInputClass} cursor-not-allowed bg-surface-low text-on-surface-variant`}
            />
          </FormField>
          <FormField label="Requester Email" required={false}>
            <input
              type="email"
              value={profile.email}
              readOnly
              aria-readonly="true"
              className={`${dashboardInputClass} cursor-not-allowed bg-surface-low text-on-surface-variant`}
            />
          </FormField>
        </div>
      </section>

      <section className={`${dashboardCardClass} flex flex-col gap-4 p-5 sm:p-6`}>
        <div>
          <h2 className="font-heading text-base font-bold text-foreground">
            Patient &amp; Hospital Details
          </h2>
          <p className="mt-0.5 text-xs text-on-surface-variant">
            Provide accurate details so compatible donors nearby can respond quickly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Recipient Name">
            <input
              type="text"
              placeholder="Patient full name"
              value={form.recipientName}
              onChange={(event) => setField("recipientName", event.target.value)}
              aria-invalid={Boolean(fieldErrors.recipientName)}
              className={dashboardInputClass}
            />
            {fieldErrors.recipientName && (
              <span className="text-xs text-danger">{fieldErrors.recipientName}</span>
            )}
          </FormField>

          <FormField label="Blood Group">
            <select
              value={form.bloodGroup}
              onChange={(event) => setField("bloodGroup", event.target.value)}
              aria-invalid={Boolean(fieldErrors.bloodGroup)}
              className={`${dashboardSelectClass} font-mono`}
            >
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
            {fieldErrors.bloodGroup && (
              <span className="text-xs text-danger">{fieldErrors.bloodGroup}</span>
            )}
          </FormField>

          <FormField label="Recipient District">
            <DistrictSelect
              value={form.districtId}
              onChange={(nextDistrictId) => {
                setField("districtId", nextDistrictId);
                setField("upazilaId", "");
              }}
              invalid={Boolean(fieldErrors.districtId)}
              className={dashboardSelectClass}
            />
            {fieldErrors.districtId && (
              <span className="text-xs text-danger">{fieldErrors.districtId}</span>
            )}
          </FormField>

          <FormField label="Recipient Upazila">
            <UpazilaSelect
              districtId={form.districtId}
              value={form.upazilaId}
              onChange={(nextUpazilaId) => setField("upazilaId", nextUpazilaId)}
              placeholder="Select upazila"
              invalid={Boolean(fieldErrors.upazilaId)}
              className={dashboardSelectClass}
            />
            {fieldErrors.upazilaId && (
              <span className="text-xs text-danger">{fieldErrors.upazilaId}</span>
            )}
          </FormField>

          <FormField label="Hospital Name">
            <input
              type="text"
              placeholder="e.g., Dhaka Medical College Hospital"
              value={form.hospitalName}
              onChange={(event) => setField("hospitalName", event.target.value)}
              aria-invalid={Boolean(fieldErrors.hospitalName)}
              className={dashboardInputClass}
            />
            {fieldErrors.hospitalName && (
              <span className="text-xs text-danger">{fieldErrors.hospitalName}</span>
            )}
          </FormField>

          <FormField label="Full Address">
            <input
              type="text"
              placeholder="Ward/road, area, city"
              value={form.fullAddress}
              onChange={(event) => setField("fullAddress", event.target.value)}
              aria-invalid={Boolean(fieldErrors.fullAddress)}
              className={dashboardInputClass}
            />
            {fieldErrors.fullAddress && (
              <span className="text-xs text-danger">{fieldErrors.fullAddress}</span>
            )}
          </FormField>

          <FormField label="Donation Date">
            <input
              type="date"
              min={minDate}
              value={form.donationDate}
              onChange={(event) => setField("donationDate", event.target.value)}
              aria-invalid={Boolean(fieldErrors.donationDate)}
              className={dashboardInputClass}
            />
            {fieldErrors.donationDate && (
              <span className="text-xs text-danger">{fieldErrors.donationDate}</span>
            )}
          </FormField>

          <FormField label="Donation Time">
            <input
              type="time"
              value={form.donationTime}
              onChange={(event) => setField("donationTime", event.target.value)}
              aria-invalid={Boolean(fieldErrors.donationTime)}
              className={dashboardInputClass}
            />
            {fieldErrors.donationTime && (
              <span className="text-xs text-danger">{fieldErrors.donationTime}</span>
            )}
          </FormField>

          <div className="sm:col-span-2">
            <FormField label="Request Message">
              <textarea
                rows={4}
                placeholder="Describe the patient's condition, urgency, and any hospital instructions..."
                value={form.requestMessage}
                onChange={(event) => setField("requestMessage", event.target.value)}
                aria-invalid={Boolean(fieldErrors.requestMessage)}
                className={dashboardTextareaClass}
              />
              {fieldErrors.requestMessage && (
                <span className="text-xs text-danger">{fieldErrors.requestMessage}</span>
              )}
            </FormField>
          </div>
        </div>
      </section>

      {submitError && (
        <p
          role="alert"
          className="rounded-lg border border-danger/25 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
        >
          {submitError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Link
          href="/dashboard/donors/my-donation-requests"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-outline-variant bg-surface-lowest px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting || profile.isBlocked}
          className="pulse-btn inline-flex h-10 items-center justify-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : created ? (
            <PlusCircle className="size-4" aria-hidden="true" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
          {isSubmitting ? "Submitting..." : "Submit Request"}
        </button>
      </div>
    </form>
  );
}

export function CreateRequestPage() {
  const profileQuery = useApiQuery("profile:me", getProfile);

  return (
    <>
      <PageHeader
        icon={PlusCircle}
        title="Create Donation Request"
        description="Provide accurate hospital and patient details so nearby compatible donors can respond quickly. New requests start as Pending."
      />

      {profileQuery.isLoading && !profileQuery.data ? (
        <LoadingPanel rows={5} />
      ) : profileQuery.error ? (
        <ErrorState message={profileQuery.error} onRetry={profileQuery.refetch} />
      ) : profileQuery.data ? (
        <CreateRequestForm
          key={`${profileQuery.data.id}:${profileQuery.data.email}`}
          profile={profileQuery.data}
        />
      ) : (
        <ErrorState
          message="Could not load your profile before creating a request."
          onRetry={profileQuery.refetch}
        />
      )}
    </>
  );
}
