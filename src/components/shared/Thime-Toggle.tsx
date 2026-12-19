"use client";

import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

// What: toggles PulseAid's light/dark theme via the html `.dark` class.
// Why: theme choice must survive reloads without a flash of the wrong palette;
// the root layout's inline script applies the stored value before first paint.
// How: clicking toggles `.dark`, syncs `color-scheme`, and persists the choice
// in localStorage; icons swap with CSS so the server markup stays identical.
export function ThemeToggle({ className }: { className?: string }) {
  const toggleTheme = () => {
    const isDarkNow = document.documentElement.classList.toggle("dark");
    document.documentElement.style.colorScheme = isDarkNow ? "dark" : "light";
    try {
      localStorage.setItem("theme", isDarkNow ? "dark" : "light");
    } catch {
      // Storage can be blocked in private mode — the toggle still works for this page.
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className={
        className ??
        "rounded-full border-outline-variant bg-surface-lowest text-primary hover:bg-surface-low"
      }
    >
      <Sun className="size-[18px] dark:hidden" strokeWidth={1.8} aria-hidden="true" />
      <Moon className="hidden size-[18px] dark:block" strokeWidth={1.8} aria-hidden="true" />
    </Button>
  );
}
