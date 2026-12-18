"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

// What: toggles PulseAid's light/dark theme via the html `.dark` class.
// Why: theme choice must survive reloads without causing hydration mismatch.
// How: localStorage stores the choice; root layout's inline script applies it early,
// while the two icons swap through CSS (`dark:hidden` / `hidden dark:block`).
export function ThemeToggle({ className }: { className?: string }) {
  useEffect(() => {
    if (localStorage.getItem("theme") === "dark") {
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    const isDarkNow = document.documentElement.classList.toggle("dark");
    document.documentElement.style.colorScheme = isDarkNow ? "dark" : "light";
    localStorage.setItem("theme", isDarkNow ? "dark" : "light");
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
