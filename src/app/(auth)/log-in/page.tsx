import type { Metadata } from "next";
import { HeartPulse, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/Authentication/auth-shell";
import { LoginForm } from "@/components/Authentication/Log_In_Form";


export const metadata: Metadata = {
  title: "Log in",
  description:
    "Sign in to PulseAid to respond to blood requests and manage your donor profile.",
};

// Login page: visual panel on the left, form on the right (Figma login design).
export default function LoginPage() {
  return (
    <AuthShell width="login">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <section className="flex flex-col justify-between gap-6 border-b border-outline-variant bg-surface-low p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0 dark:bg-linear-to-b dark:from-surface-low dark:to-surface-lowest">
          <div className="relative h-56 overflow-hidden rounded-xl border border-outline-variant bg-primary">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgb(255_255_255/28%),transparent_42%),radial-gradient(circle_at_85%_85%,rgb(255_180_171/35%),transparent_55%)]" />
            <div className="absolute -top-10 -right-10 size-40 rounded-full border border-white/20" />
            <div className="absolute -bottom-14 -left-10 size-48 rounded-full border border-white/15" />
            <div className="relative flex h-full flex-col justify-between p-5 text-white">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide backdrop-blur-sm">
                <HeartPulse className="size-3.5" aria-hidden="true" />
                Live donor network
              </span>
              <div>
                <p className="font-heading text-2xl leading-tight font-extrabold">
                  Every drop counts.
                </p>
                <p className="mt-1 max-w-64 text-sm text-white/80">
                  One donation can save up to three lives.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1 text-[11px] font-semibold text-primary">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              PulseAid Portal
            </span>
            <h1 className="font-heading text-2xl leading-8 font-bold text-balance text-foreground">
              Coordinate life-saving donations in one place.
            </h1>
            <p className="text-sm text-pretty text-on-surface-variant">
              Sign in to respond to urgent hospital requests, track your 90-day
              donor eligibility, and support patients across 64 districts.
            </p>
          </div>
        </section>

        <LoginForm />
      </div>
    </AuthShell>
  );
}
