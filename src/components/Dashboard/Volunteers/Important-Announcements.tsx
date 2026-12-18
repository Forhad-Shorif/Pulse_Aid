"use client";

import { VolunteerAnnouncementsPage } from "../Shared/Announcements";

// What: volunteer important-announcements page component.
// Why: keeps the volunteer route thin while reusing the notice editor UI.
// How: re-exports the volunteer management view under the role file name.
export function VolunteersImportantAnnouncements() {
  return <VolunteerAnnouncementsPage />;
}
