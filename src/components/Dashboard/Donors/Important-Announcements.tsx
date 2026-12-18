"use client";

import { PublishedAnnouncementsPage } from "../Shared/Announcements";

// What: donor important-announcements page component.
// Why: keeps the donor route thin while reusing the published notice feed.
// How: re-exports the donor read-only feed under the role file name.
export function DonorsImportantAnnouncements() {
  return <PublishedAnnouncementsPage />;
}
