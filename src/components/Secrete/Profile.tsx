"use client";

// What: secret-area profile entry named by the approved folder structure.
// Why: keeps one shared profile implementation across dashboard and secret routes.
// How: re-exports the shared dashboard Profile page component.
export { ProfilePage as SecreteProfile } from "@/components/Dashboard/Shared/Profile";
