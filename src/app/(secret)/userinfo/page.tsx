import { redirect } from "next/navigation";

import { ServerUser } from "@/lib/auth/Server-User";

// `/userinfo` has no list view of its own; send active admins to the admin
// users table, and gate everyone else the same way dashboard routes do.
export default async function UserInfoIndexPage() {
  const user = await ServerUser();

  if (!user) redirect("/unauthorized");
  if (user.role !== "admin" || user.status !== "active") redirect("/unaccess");

  redirect("/dashboard/admin/all-users");
}
