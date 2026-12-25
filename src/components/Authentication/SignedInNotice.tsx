"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import showToast from "@/lib/utils/toast";

// What: shows a one-time welcome-back toast when a signed-in user is sent
// away from an auth page.
// Why: the redirect happens in a server layout, so the toast must run on the
// destination page in the browser.
// How: watches the URL for `notice=signed-in`, shows the toast once, then
// strips only that query flag while keeping other params and the hash intact.
export function SignedInNotice() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("notice") !== "signed-in") return;

    showToast.success("You're already signed in — welcome back!", {
      id: "signed-in-notice",
      autoClose: 2400,
    });

    params.delete("notice");
    const query = params.toString();
    router.replace(
      `${pathname}${query ? `?${query}` : ""}${window.location.hash}`,
      { scroll: false },
    );
  }, [pathname, router]);

  return null;
}
