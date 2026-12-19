"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, ImagePlus, UserRound } from "lucide-react";

import { DistrictSelect, UpazilaSelect } from "@/components/shared/LocationSelects";
import { uploadAvatar } from "@/features/auth/uploads";
import { authClient } from "@/lib/auth/client";
import { BLOOD_GROUPS } from "@/lib/constants/blood";
import { getDistrictById, getDistrictByName } from "@/lib/constants/districts";
import {
  getUpazilaById,
  isValidUpazilaForDistrict,
} from "@/lib/constants/upazilas";

const inputClass =
  "w-full rounded-lg border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-2 focus:ring-primary/15";

const DEFAULT_DISTRICT_ID = getDistrictByName("Dhaka")?.id ?? "";

// Registration form + live donor card preview.
// All fields are controlled where the preview or dependent select needs them.
export function RegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [bloodGroup, setBloodGroup] = useState<string>(BLOOD_GROUPS[0]);
  const [districtId, setDistrictId] = useState(DEFAULT_DISTRICT_ID);
  const [upazilaId, setUpazilaId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    tone: "error" | "success";
  } | null>(null);

  // Release the object URL when the preview changes or the form unmounts.
  useEffect(() => {
    return () => {
      if (avatarUrl) URL.revokeObjectURL(avatarUrl);
    };
  }, [avatarUrl]);

  const initials =
    fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase())
      .join("") || "PA";

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;
  const districtLabel = getDistrictById(districtId)?.name ?? "District";
  const upazilaLabel = getUpazilaById(upazilaId)?.name ?? "Upazila";

  // Validates the chosen image locally and keeps it for the backend ImageBB
  // upload that runs right after the account is created.
  function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxSize = 2 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      setMessage({
        text: "Only JPG, PNG or WebP images are allowed.",
        tone: "error",
      });
      return;
    }

    if (file.size > maxSize) {
      setMessage({
        text: "Avatar image must be 2 MB or smaller.",
        tone: "error",
      });
      return;
    }

    setAvatarFile(file);
    setAvatarUrl(URL.createObjectURL(file));
    setMessage(null);
  }

  // Changing district clears the old upazila because it belongs to the old
  // district; the shared upazila select stays disabled until a new choice.
  function handleDistrictChange(nextDistrictId: string) {
    setDistrictId(nextDistrictId);
    setUpazilaId("");
  }

  // Validates locally, then creates the Better Auth account. The backend hook
  // stores the donor profile with these exact fields, so the new session is
  // ready for the donor dashboard right away.
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();

    if (fullName.trim().length < 3) {
      setMessage({ text: "Please enter your full name.", tone: "error" });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage({ text: "Please enter a valid email address.", tone: "error" });
      return;
    }

    if (password.length < 8) {
      setMessage({
        text: "Password must be at least 8 characters long.",
        tone: "error",
      });
      return;
    }

    if (password !== confirmPassword) {
      setMessage({ text: "Passwords do not match.", tone: "error" });
      return;
    }

    if (!isValidUpazilaForDistrict(districtId, upazilaId)) {
      setMessage({
        text: "Please select your district and upazila.",
        tone: "error",
      });
      return;
    }

    const district = getDistrictById(districtId)?.name ?? "";
    const upazila = getUpazilaById(upazilaId)?.name ?? "";

    setIsSubmitting(true);
    setMessage(null);

    const { error } = await authClient.signUp.email({
      name: fullName.trim(),
      email,
      password,
      bloodGroup,
      district,
      upazila,
    });

    if (error) {
      setMessage({
        text:
          error.message ||
          "Could not create your account. Please check your details and try again.",
        tone: "error",
      });
      setIsSubmitting(false);
      return;
    }

    // Avatar is optional: the account already exists, so a failed upload only
    // means the donor keeps the default initials until the profile is edited.
    if (avatarFile) {
      try {
        await uploadAvatar(avatarFile);
      } catch {
        // Intentionally ignored; registration continues without an avatar.
      }
    }

    setMessage({
      text: "Account created. Taking you to your donor dashboard...",
      tone: "success",
    });
    router.replace("/dashboard/donors");
    router.refresh();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12">
      <section className="flex flex-col justify-between gap-6 border-b border-outline-variant bg-surface-low p-6 sm:p-8 lg:col-span-4 lg:border-r lg:border-b-0">
        <div className="flex flex-col gap-4">
          <div className="relative h-48 overflow-hidden rounded-xl border border-outline-variant bg-primary">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgb(255_255_255/30%),transparent_45%),radial-gradient(circle_at_80%_80%,rgb(255_137_125/40%),transparent_55%)]" />
            <div className="absolute -top-8 -right-8 size-32 rounded-full border border-white/20" />
            <div className="absolute -bottom-12 -left-8 size-40 rounded-full border border-white/15" />
            <div className="relative flex h-full flex-col justify-end p-5 text-white">
              <p className="font-heading text-xl leading-tight font-extrabold">
                Your blood can be someone&apos;s second chance.
              </p>
              <p className="mt-1 text-xs text-white/80">
                Join a verified network of voluntary donors.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
              Join as a donor
            </h1>
            <p className="text-sm text-on-surface-variant">
              Your profile helps hospitals and patients reach you when your
              blood group is urgently needed.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-5">
          <p className="text-xs font-semibold text-on-surface-variant">
            Live Donor Card Preview
          </p>

          <div className="flex items-center gap-3">
            {avatarUrl ? (
              // Blob preview is local-only, so next/image optimization is not useful.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt="Selected donor avatar"
                className="size-12 shrink-0 rounded-full border border-outline-variant object-cover"
              />
            ) : (
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-low font-heading text-sm font-bold text-primary">
                {fullName.trim() ? initials : <UserRound className="size-5" />}
              </span>
            )}

            <div className="min-w-0">
              <p className="truncate font-heading text-base font-bold text-foreground">
                {fullName.trim() || "Your Name"}
              </p>
              <p className="truncate text-xs text-on-surface-variant">
                {districtLabel}, {upazilaLabel}
              </p>
            </div>

            <span className="ml-auto rounded-full border border-outline-variant bg-surface-low px-3 py-1 font-mono text-xs font-semibold text-primary">
              {bloodGroup}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-outline-variant pt-3">
            <span className="inline-flex items-center rounded-full bg-success-container px-2.5 py-0.5 text-[11px] font-semibold text-on-success-container">
              Active Donor
            </span>
            <span className="text-[11px] text-on-surface-variant">
              Default Role: Donor
            </span>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6 p-6 sm:p-8 lg:col-span-8">
        <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Full Name
              </span>
              <input
                name="name"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="e.g., Tariqul Islam"
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Email Address
              </span>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Avatar Photo (ImageBB)
              </span>
              <span className="relative flex items-center">
                <ImagePlus
                  className="pointer-events-none absolute left-3 size-4 text-on-surface-variant"
                  aria-hidden="true"
                />
                <input
                  name="avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarChange}
                  className={`${inputClass} py-2 pl-10 text-xs text-on-surface-variant file:mr-3 file:rounded-md file:border-0 file:bg-surface-low file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary`}
                />
              </span>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Blood Group
              </span>
              <span className="relative flex items-center">
                <select
                  name="bloodGroup"
                  required
                  value={bloodGroup}
                  onChange={(event) => setBloodGroup(event.target.value)}
                  className={`${inputClass} appearance-none pr-10`}
                >
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 size-4 text-on-surface-variant"
                  aria-hidden="true"
                />
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                District
              </span>
              <span className="relative flex items-center">
                <DistrictSelect
                  name="district"
                  value={districtId}
                  onChange={handleDistrictChange}
                  placeholder="Select district"
                  className={`${inputClass} appearance-none pr-10`}
                />
                <ChevronDown
                  className="pointer-events-none absolute right-3 size-4 text-on-surface-variant"
                  aria-hidden="true"
                />
              </span>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Upazila
              </span>
              <span className="relative flex items-center">
                <UpazilaSelect
                  name="upazila"
                  districtId={districtId}
                  value={upazilaId}
                  onChange={setUpazilaId}
                  placeholder="Select upazila"
                  className={`${inputClass} appearance-none pr-10`}
                />
                <ChevronDown
                  className="pointer-events-none absolute right-3 size-4 text-on-surface-variant"
                  aria-hidden="true"
                />
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Password
              </span>
              <input
                name="password"
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Create a password"
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Confirm Password
              </span>
              <input
                name="confirmPassword"
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter password"
                className={inputClass}
              />
              <span
                className={
                  confirmPassword.length === 0
                    ? "text-[11px] text-on-surface-variant"
                    : passwordsMatch
                      ? "text-[11px] font-medium text-success"
                      : "text-[11px] font-medium text-danger"
                }
              >
                {confirmPassword.length === 0
                  ? "Must match your password"
                  : passwordsMatch
                    ? "Passwords match"
                    : "Passwords do not match"}
              </span>
            </label>
          </div>

          {message ? (
            <p
              role={message.tone === "error" ? "alert" : "status"}
              className={
                message.tone === "success"
                  ? "rounded-lg border border-success/30 bg-success-container px-3 py-2 text-xs font-medium text-on-success-container"
                  : "rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-xs font-medium text-danger"
              }
            >
              {message.text}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="pulse-btn mt-2 inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{isSubmitting ? "Creating account..." : "Create Donor Account"}</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </form>

        <div className="border-t border-outline-variant pt-4 text-center">
          <p className="text-sm text-on-surface-variant">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary transition-colors hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
