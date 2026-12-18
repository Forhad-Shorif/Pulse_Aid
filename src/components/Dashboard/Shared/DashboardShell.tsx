"use client";

import { DashboardSidebar } from "@/app/components/Dashboard-SideBar";

import { DashboardContent } from "./DashboardContent";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh w-full bg-background">
      <a
        href="#dashboard-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to dashboard content
      </a>

      <DashboardSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardContent>{children}</DashboardContent>
      </div>
    </div>
  );
}
