"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CalendarDays,
  Droplet,
  Eye,
  FileText,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import {
  dashboardCardClass,
  ErrorState,
  LoadingPanel,
} from "@/components/Dashboards/DashboardUi";
import { useApiQuery } from "@/hooks/useApiQuery";
import { getAdminUserDetail } from "@/lib/api/Dashboard_Api";
import { getInitials, normalizeRole, ROLE_LABELS } from "@/lib/constants/roles";
import type { AdminUserDetail } from "@/lib/types/admin-user";

// Formats an ISO timestamp for the read-only admin detail cards.
function formatDate(value: string | null): string {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Dhaka",
    }).format(date);
  } catch {
    return value.slice(0, 10);
  }
}

// Display-friendly role text from the stored backend role value.
function roleLabel(role: string): string {
  const normalized = normalizeRole(role);
  return normalized ? ROLE_LABELS[normalized] : "Donor";
}

// One read-only label/value row inside the info cards.
function InfoItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-outline-variant bg-surface-low/50 p-3.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-container text-primary">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold tracking-wide text-on-surface-variant uppercase">
          {label}
        </dt>
        <dd className="mt-0.5 text-sm font-medium break-words text-foreground">
          {value}
        </dd>
      </div>
    </div>
  );
}

// What: read-only admin view of one user's account and donor profile info.
// Why: admins need to inspect user details without being able to edit/delete
// them from this page; backend also enforces admin-only access.
// How: fetches the admin detail endpoint by route id and renders two info
// cards (Account Info + Donor Profile) with loading/error/retry states.
export function UserInfoView({ userId }: { userId: string }) {
  const query = useApiQuery(`admin-user-info:${userId}`, (signal) =>
    getAdminUserDetail(userId, signal),
  );

  const user: AdminUserDetail | null = query.data;
  const details = user?.personalDetails;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 md:py-10">
      <Link
        href="/dashboard/admin/all-users"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-on-surface-variant transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to All Users
      </Link>

      <header className="mb-6 flex flex-col justify-between gap-3 border-b border-outline-variant pb-5 md:flex-row md:items-end">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            User Info
          </h1>
          <p className="mt-1.5 text-sm text-on-surface-variant">
            Read-only account and donor profile details for admin review.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-outline-variant bg-surface-low px-3 py-1 text-xs font-semibold text-on-surface-variant">
          <Eye className="size-3.5 text-primary" aria-hidden="true" />
          View only — no edit or delete
        </span>
      </header>

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={5} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : user ? (
        <div className="flex flex-col gap-5">
          {/* Identity summary card */}
          <section
            className={`${dashboardCardClass} flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6`}
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border border-outline-variant bg-primary text-lg font-bold text-primary-foreground">
                {user.image ? (
                  // Remote avatar URL skips next/image optimization.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name || "User avatar"}
                    className="size-full object-cover"
                  />
                ) : (
                  getInitials(user.name || user.email || "User")
                )}
              </span>
              <div className="min-w-0">
                <h2 className="truncate font-heading text-xl font-bold text-foreground">
                  {user.name || "Unnamed user"}
                </h2>
                <p className="mt-0.5 truncate text-sm text-on-surface-variant">
                  {user.email || "Email not available"}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-surface-container px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    <ShieldCheck className="size-3" aria-hidden="true" />
                    {roleLabel(user.role)}
                  </span>
                  <span
                    className={
                      user.status === "active"
                        ? "inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-0.5 text-[11px] font-semibold text-on-success-container"
                        : "inline-flex items-center rounded-full bg-danger/10 px-2.5 py-0.5 text-[11px] font-semibold text-danger"
                    }
                  >
                    <BadgeCheck className="size-3" aria-hidden="true" />
                    {user.status === "active" ? "Active" : "Blocked"}
                  </span>
                  {user.bloodGroup && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-low px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
                      <Droplet className="size-3" fill="currentColor" aria-hidden="true" />
                      {user.bloodGroup}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Two read-only info sections */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <section className={`${dashboardCardClass} flex flex-col gap-4 p-5 sm:p-6`}>
              <div className="flex items-center gap-2">
                <UserRound className="size-5 text-primary" aria-hidden="true" />
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Account Info
                </h2>
              </div>
              <dl className="flex flex-col gap-3">
                <InfoItem
                  label="Full Name"
                  value={user.name || "Not provided"}
                  icon={UserRound}
                />
                <InfoItem
                  label="Email Address"
                  value={user.email || "Not provided"}
                  icon={Mail}
                />
                <InfoItem
                  label="Phone Number"
                  value={user.phone || "Not provided"}
                  icon={Phone}
                />
                <InfoItem
                  label="Role"
                  value={roleLabel(user.role)}
                  icon={ShieldCheck}
                />
                <InfoItem
                  label="Account Status"
                  value={user.status === "active" ? "Active" : "Blocked"}
                  icon={BadgeCheck}
                />
                <InfoItem
                  label="Member Since"
                  value={formatDate(user.createdAt)}
                  icon={CalendarDays}
                />
              </dl>
            </section>

            <section className={`${dashboardCardClass} flex flex-col gap-4 p-5 sm:p-6`}>
              <div className="flex items-center gap-2">
                <Droplet className="size-5 text-primary" aria-hidden="true" />
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Donor Profile Info
                </h2>
              </div>
              <dl className="flex flex-col gap-3">
                <InfoItem
                  label="Blood Group"
                  value={user.bloodGroup || "Not provided"}
                  icon={Droplet}
                />
                <InfoItem
                  label="District"
                  value={user.district || "Not provided"}
                  icon={MapPin}
                />
                <InfoItem
                  label="Upazila"
                  value={user.upazila || "Not provided"}
                  icon={MapPin}
                />
                <InfoItem
                  label="Registered Donor Search"
                  value={
                    user.donorSearchConsent
                      ? "Listed — visible to public search"
                      : "Hidden — consent not given"
                  }
                  icon={Eye}
                />
                <InfoItem
                  label="Profile Updated"
                  value={formatDate(user.profileUpdatedAt)}
                  icon={CalendarDays}
                />
              </dl>
            </section>
          </div>

          {/* Personal & Additional Details (read-only) */}
          <section className={`${dashboardCardClass} flex flex-col gap-4 p-5 sm:p-6`}>
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-container text-primary">
                <Briefcase className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Personal &amp; Additional Details
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
                  Profession, date of birth, addresses, and emergency contact
                  shared in the user&apos;s profile. These details stay private
                  and are shown read-only to admins.
                </p>
              </div>
            </div>

            {details ? (
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InfoItem
                  label="Profession / Occupation"
                  value={details.profession || "Not provided"}
                  icon={Briefcase}
                />
                <InfoItem
                  label="Workplace / Institution"
                  value={details.organization || "Not provided"}
                  icon={Briefcase}
                />
                <InfoItem
                  label="Date of Birth"
                  value={
                    details.dateOfBirth
                      ? formatDate(details.dateOfBirth)
                      : "Not provided"
                  }
                  icon={CalendarDays}
                />
                <InfoItem
                  label="Gender"
                  value={details.gender || "Not provided"}
                  icon={UserRound}
                />
                <InfoItem
                  label="Emergency Contact"
                  value={details.emergencyContact || "Not provided"}
                  icon={Phone}
                />
                <InfoItem
                  label="National / Student ID"
                  value={details.nationalId || "Not provided"}
                  icon={FileText}
                />
                <InfoItem
                  label="Present Address"
                  value={details.presentAddress || "Not provided"}
                  icon={MapPin}
                />
                <InfoItem
                  label="Permanent Address"
                  value={details.permanentAddress || "Not provided"}
                  icon={MapPin}
                />
                <div className="sm:col-span-2">
                  <InfoItem
                    label="Short Bio / Donor Note"
                    value={details.bio || "Not provided"}
                    icon={FileText}
                  />
                </div>
              </dl>
            ) : (
              <p className="rounded-xl border border-dashed border-outline-variant bg-surface-low px-4 py-5 text-sm text-on-surface-variant">
                No personal &amp; additional details added by this user yet.
              </p>
            )}
          </section>
        </div>
      ) : (
        <ErrorState message="User info was empty." onRetry={query.refetch} />
      )}
    </main>
  );
}
