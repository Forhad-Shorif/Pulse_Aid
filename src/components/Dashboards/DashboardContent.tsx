// What: shared dashboard main content area beneath the sidebar.
// Why: all role portals need identical max-width, spacing and skip-link target.
// How: keeps extra top padding on mobile so the floating menu button never
// covers page content while desktop uses the same spacing as the Figma frame.
export function DashboardContent({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main
      id="dashboard-main"
      className="flex-1 px-4 pt-16 pb-5 sm:px-6 sm:pt-20 sm:pb-6 lg:px-8 lg:py-8"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3.5 sm:gap-5 lg:gap-6">
        {children}
      </div>
    </main>
  );
}
