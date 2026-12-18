// Auth route group layout. Each auth page renders its own AuthShell so the
// login card can stay narrower while registration gets the wider Figma layout.
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
