
import { PublicFooter } from "@/components/shared/Footer";
import { PublicNavbar } from "@/components/shared/Navbar";

// Public marketing route group layout: shared PulseAid navbar + footer.
// Dashboard and auth pages live in separate route groups and never inherit this chrome.
// The chatbot widget is mounted once in the root layout for every route.
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <PublicNavbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}
