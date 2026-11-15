import { useSyncExternalStore } from "react";
import { THEME_ATTRIBUTE, type Theme } from "@/lib/theme";

function getActiveTheme(): Theme {
  const chosenTheme = document.documentElement.getAttribute(THEME_ATTRIBUTE);
  // Light unless the visitor has chosen dark; the OS setting is deliberately ignored.
  return chosenTheme === "dark" ? "dark" : "light";
}

// The server cannot know the theme, so client components render a placeholder first.
function getServerTheme(): Theme | null {
  return null;
}

/** Re-renders when the theme attribute changes. */
function subscribeToThemeChanges(onThemeChange: () => void) {
  const attributeObserver = new MutationObserver(onThemeChange);
  attributeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [THEME_ATTRIBUTE],
  });
  return () => attributeObserver.disconnect();
}

/** The theme the page is showing right now, or null during server rendering. For client components. */
export function useActiveTheme(): Theme | null {
  return useSyncExternalStore(subscribeToThemeChanges, getActiveTheme, getServerTheme);
}
