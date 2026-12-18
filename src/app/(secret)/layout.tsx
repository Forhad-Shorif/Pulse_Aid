// Protected ("secret") route group er layout — dashboard/account er moto
// login-lagbe emon page gulo ekhane thakbe. Auth gate pore ekhane add hobe;
// apatoto children ke full-height wrapper e render kora hocche.
export default function SecretLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="flex min-h-full flex-1 flex-col">{children}</div>;
}
