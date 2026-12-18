import type { Metadata } from "next";
import { Instrument_Sans, Mulish, Spline_Sans_Mono } from "next/font/google";
import { SignOutProvider } from "@/components/Authentication/Sign-Out";
import "../styles/globals.css";

// Body copy uses Instrument Sans; headings use Mulish; IDs/time metadata use
// Spline Sans Mono — matching the PulseAid Figma design system.
const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
});

const mulish = Mulish({
  variable: "--font-mulish",
  subsets: ["latin"],
});

const splineSansMono = Spline_Sans_Mono({
  variable: "--font-spline-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PulseAid — Donate Blood, Save a Life",
    template: "%s — PulseAid",
  },
  description:
    "PulseAid connects voluntary blood donors with patients and hospitals across Bangladesh.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${mulish.variable} ${splineSansMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SignOutProvider>
          {children}
        </SignOutProvider>
      </body>
    </html>
  );
}
