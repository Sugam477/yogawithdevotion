import { useSyncExternalStore } from "react";
import { THEME_ATTRIBUTE, type Theme } from "@/lib/theme";

const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

function getActiveTheme(): Theme {
  const chosenTheme = document.documentElement.getAttribute(THEME_ATTRIBUTE);
  if (chosenTheme === "light" || chosenTheme === "dark") return chosenTheme;
  return window.matchMedia(DARK_SCHEME_QUERY).matches ? "dark" : "light";
}

// The server cannot know the theme, so client components render a placeholder first.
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

/** The theme the page is showing right now, or null during server rendering. For client components. */
export function useActiveTheme(): Theme | null {
  return useSyncExternalStore(subscribeToThemeChanges, getActiveTheme, getServerTheme);
}
