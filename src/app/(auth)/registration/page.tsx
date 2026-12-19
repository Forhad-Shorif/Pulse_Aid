import { AuthShell } from "@/components/Authentication/auth-shell";
import { RegisterForm } from "@/components/Dashboards/Donors/Registration_Form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create donor account",
  description:
    "Join PulseAid as a voluntary blood donor and help patients across Bangladesh.",
};

// Registration page: donor details form with a live profile card preview.
export default function RegisterPage() {
  return (
    <AuthShell width="register">
      <RegisterForm />
    </AuthShell>
  );
}
