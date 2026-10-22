"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { THEME_ATTRIBUTE, THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

function getActiveTheme(): Theme {
  const chosenTheme = document.documentElement.getAttribute(THEME_ATTRIBUTE);
  if (chosenTheme === "light" || chosenTheme === "dark") return chosenTheme;
  return window.matchMedia(DARK_SCHEME_QUERY).matches ? "dark" : "light";
}

// The server cannot know the theme, so it renders the placeholder.
function getServerTheme(): Theme | null {
  return null;
}

/** Re-renders when the attribute changes or, with no saved choice, the OS theme does. */
function subscribeToThemeChanges(onThemeChange: () => void) {
  const attributeObserver = new MutationObserver(onThemeChange);
  attributeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [THEME_ATTRIBUTE],
  });
  const darkSchemeQuery = window.matchMedia(DARK_SCHEME_QUERY);
  darkSchemeQuery.addEventListener("change", onThemeChange);

  return () => {
    attributeObserver.disconnect();
    darkSchemeQuery.removeEventListener("change", onThemeChange);
  };
}

export function ThemeToggle() {
  const activeTheme = useSyncExternalStore(
    subscribeToThemeChanges,
    getActiveTheme,
    getServerTheme,
  );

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
      className="grid size-11 place-items-center rounded-full border border-line text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
    >
      {isDark ? <Moon size={18} aria-hidden /> : <Sun size={18} aria-hidden />}
    </button>
  );
}
