"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-outline-variant bg-surface-lowest py-2.5 pr-3.5 pl-10 text-sm text-foreground outline-none transition placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-2 focus:ring-primary/15";

// Login form: client-side validation + password visibility toggle.
// Auth API call is intentionally left as the integration point for Better Auth.
export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters long.");
      return;
    }

    // Temporary console check — pretty JSON, no fetch/server call until wired.
    console.log(
      "[PulseAid login] form data\n" +
        JSON.stringify({ email, passwordLength: password.length }, null, 2),
    );

    setMessage("Form data logged to console. No server call was made.");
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
            role="status"
            className="rounded-lg border border-outline-variant bg-surface-low px-3 py-2 text-xs text-on-surface-variant"
          >
            {message}
          </p>
        ) : null}

        <button
          type="submit"
          className="pulse-btn mt-2 inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm font-semibold"
        >
          <span>Sign in to PulseAid</span>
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
