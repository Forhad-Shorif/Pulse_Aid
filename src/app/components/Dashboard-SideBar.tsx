"use client";

// What: app-level sidebar export named by the approved folder structure.
// Why: keeps the canonical DashboardSidebar implementation in one shared module.
// How: re-exports the shared dashboard sidebar for app-level consumers.
export {
  DashboardSidebar as DashboardSideBar,
  DashboardSidebar,
  DashboardSidebarContent,
} from "@/components/Dashboard/Shared/DashboardSidebar";
