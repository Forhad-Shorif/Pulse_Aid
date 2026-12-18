"use client";

import { CheckCircle2, Loader2, MapPin, PhoneCall, Send } from "lucide-react";
import { useState } from "react";

import { apiFetch, ApiError } from "@/lib/api/client";

type FieldErrors = Partial<Record<"name" | "email" | "message", string>>;

const inputClass =
  "w-full rounded-lg border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/15";

// What: public contact section from the Figma home page.
// Why: routes general/emergency coordination messages to the backend instead of
// faking a success state in the browser.
// How: validates locally, posts to `/api/v1/contact-messages`, preserves input
// on error, and only shows success after the backend confirms.
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(): boolean {
    const errors: FieldErrors = {};

    if (name.trim().length < 2) {
      errors.name = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (message.trim().length < 10) {
      errors.message = "Please describe your message in at least 10 characters.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitted(false);
    setSubmitError(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await apiFetch("/contact-messages", {
        method: "POST",
        body: {
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        },
      });
      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
      setFieldErrors({});
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : "Could not send your message. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section id="contact" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div>
            <h2 className="mb-2 font-heading text-3xl font-bold tracking-tight text-foreground md:text-[32px] md:leading-10">
              Need urgent coordination?
            </h2>
            <p className="text-sm leading-relaxed text-on-surface-variant md:text-base">
              Reach our 24/7 volunteer desk for emergency hospital requests,
              blood camp partnerships, or account support.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <a
              href="tel:+8801711000911"
              className="flex items-start gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-4 transition-colors hover:border-primary/40"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-container text-primary">
                <PhoneCall className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-xs font-semibold text-on-surface-variant">
                  24/7 Emergency Helpline
                </span>
                <span className="block font-mono text-base font-semibold text-foreground">
                  +880 1711-000911
                </span>
              </span>
            </a>

            <div className="flex items-start gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-container text-primary">
                <MapPin className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-xs font-semibold text-on-surface-variant">
                  Coordination Center
                </span>
                <span className="block text-sm text-foreground">
                  House 14, Road 6, Dhanmondi, Dhaka 1205
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-outline-variant bg-surface-lowest p-5 sm:p-7 lg:col-span-7">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-foreground">
                  Your name
                </span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="e.g., Rafiqul Islam"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
                  className={inputClass}
                />
                {fieldErrors.name && (
                  <span id="contact-name-error" className="text-xs text-danger">
                    {fieldErrors.name}
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-foreground">
                  Email address
                </span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
                  className={inputClass}
                />
                {fieldErrors.email && (
                  <span id="contact-email-error" className="text-xs text-danger">
                    {fieldErrors.email}
                  </span>
                )}
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">Message</span>
              <textarea
                name="message"
                rows={4}
                placeholder="Share hospital details, blood group needed, or your question..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? "contact-message-error" : undefined}
                className={`${inputClass} resize-y`}
              />
              {fieldErrors.message && (
                <span id="contact-message-error" className="text-xs text-danger">
                  {fieldErrors.message}
                </span>
              )}
            </label>

            {submitError && (
              <p
                role="alert"
                className="rounded-lg border border-danger/25 bg-danger/10 px-3.5 py-2.5 text-xs font-medium text-danger"
              >
                {submitError}
              </p>
            )}

            {submitted && (
              <p
                role="status"
                aria-live="polite"
                className="flex items-center gap-2 rounded-lg bg-success-container px-3.5 py-2.5 text-xs font-medium text-on-success-container"
              >
                <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                Message received. Our coordinator will reply shortly.
              </p>
            )}

            <div className="flex items-center justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="pulse-btn inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="size-4" aria-hidden="true" />
                    Send Message
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
