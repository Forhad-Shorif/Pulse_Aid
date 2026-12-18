import { PublicFooter } from "@/components/shared/Footer";
import { PublicNavbar } from "@/components/shared/Navbar";

// Public service/guide route group layout (safety guide, compatibility,
// privacy & verification). Shares the same public chrome as the home page.
export default function ServiceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <PublicNavbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}
