"use client";

import { Moon, Sun } from "lucide-react";
import { THEME_ATTRIBUTE, THEME_STORAGE_KEY, type Theme } from "@/lib/theme";
import { useActiveTheme } from "@/lib/use-active-theme";

export function ThemeToggle() {
  const activeTheme = useActiveTheme();

  function handleThemeToggle() {
    const nextTheme: Theme = activeTheme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute(THEME_ATTRIBUTE, nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Private browsing or blocked storage — the toggle still works for this visit.
    }
  }

  // Reserve the space before hydration so the header does not shift.
  if (activeTheme === null) {
    return <div className="size-11" aria-hidden="true" />;
  }

  const isDark = activeTheme === "dark";

  return (
    <button
      type="button"
      onClick={handleThemeToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="icon-button"
    >
      {isDark ? <Moon size={18} aria-hidden /> : <Sun size={18} aria-hidden />}
    </button>
  );
}
