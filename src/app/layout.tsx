import type { Metadata } from "next";
import { Instrument_Sans, Mulish, Spline_Sans_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { SignOutProvider } from "@/components/Authentication/Sign-Out";
import { SignedInNotice } from "@/components/Authentication/SignedInNotice";
import { ChatbotWidget } from "@/features/chatbot/components/ChatbotWidget";
import "../styles/globals.css";

// Applies the saved theme before React hydrates so dashboard/public reloads
// never flash light mode or reset the user's choice. Falls back to the OS
// preference only when no explicit choice has been stored yet.
const THEME_INIT_SCRIPT = `(function(){try{var saved=localStorage.getItem("theme");var prefersDark=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;var dark=saved==="dark"||(!saved&&prefersDark);var root=document.documentElement;root.classList.toggle("dark",dark);root.style.colorScheme=dark?"dark":"light";}catch(e){}})();`;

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
  // Rendered once from the root layout so the assistant appears on public
  // pages, auth screens and every role dashboard. It stays hidden until the
  // public build-time flag is explicitly enabled.
  const chatbotEnabled = process.env.NEXT_PUBLIC_CHATBOT_ENABLED === "true";

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrumentSans.variable} ${mulish.variable} ${splineSansMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SignOutProvider>
          {children}
        </SignOutProvider>
        <SignedInNotice />
        {chatbotEnabled ? <ChatbotWidget /> : null}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
