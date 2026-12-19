"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";

import { dashboardPath } from "@/app/components/Dashboard-SideBar";
import { authClient } from "@/lib/auth/client";
import { normalizeRole } from "@/lib/constants/roles";

const inputClass =
  "w-full rounded-lg border border-outline-variant bg-surface-lowest py-2.5 pr-3.5 pl-10 text-sm text-foreground outline-none transition placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-2 focus:ring-primary/15";

type Message = { text: string; tone: "error" | "success" };

// Login form: validates input, then signs in through the Better Auth client.
export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  // Signs in with email/password and sends the user to their role dashboard.
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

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

    setIsSubmitting(true);
    setMessage(null);

    const { error } = await authClient.signIn.email({ email, password });

    if (error) {
      setMessage({
        text:
          error.message ||
          "Could not sign you in. Please check your details and try again.",
        tone: "error",
      });
      setIsSubmitting(false);
      return;
    }

    // Session user carries the profile role, so the redirect matches the portal.
    const { data: session } = await authClient.getSession();
    const role =
      normalizeRole((session?.user as { role?: string } | undefined)?.role) ??
      "donor";

    router.replace(dashboardPath(role));
    router.refresh();
    setIsSubmitting(false);
  }

  return (
    <section className="flex flex-col justify-center gap-6 p-6 sm:p-8 md:p-10 lg:col-span-7">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
          Welcome back
        </h2>
        <p className="text-sm text-on-surface-variant">
          Enter your registered email and password to continue.
        </p>
      </div>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-foreground">Email address</span>
          <span className="relative flex items-center">
            <Mail
              className="pointer-events-none absolute left-3 size-4 text-on-surface-variant"
              aria-hidden="true"
            />
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className={inputClass}
            />
          </span>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-foreground">Password</span>
          <span className="relative flex items-center">
            <Lock
              className="pointer-events-none absolute left-3 size-4 text-on-surface-variant"
              aria-hidden="true"
            />
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              className={`${inputClass} pr-10`}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute right-3 text-on-surface-variant transition-colors hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </span>
        </label>

        {message ? (
          <p
            role={message.tone === "error" ? "alert" : "status"}
            className={
              message.tone === "error"
                ? "rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-xs font-medium text-danger"
                : "rounded-lg border border-success/30 bg-success-container px-3 py-2 text-xs font-medium text-on-success-container"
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
          <span>{isSubmitting ? "Signing in..." : "Sign in to PulseAid"}</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </form>

      <div className="border-t border-outline-variant pt-4 text-center">
        <p className="text-sm text-on-surface-variant">
          New to PulseAid?{" "}
          <Link
            href="/register"
            className="font-semibold text-primary transition-colors hover:underline"
          >
            Join as a Donor
          </Link>
        </p>
      </div>
    </section>
  );
}
