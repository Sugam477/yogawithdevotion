import { brandColors } from "@/lib/brand-colors";

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";
export const THEME_ATTRIBUTE = "data-theme";

/** The phone browser bar colour for each theme, so the bar always matches the page. */
const BROWSER_BAR_COLORS: Record<Theme, string> = {
  light: brandColors.background,
  dark: brandColors.darkBackground,
};

const THEME_COLOR_META_SELECTOR = 'meta[name="theme-color"]';

/** Switches the page and the browser bar to the theme. Client-side only. */
export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
  document.querySelectorAll(THEME_COLOR_META_SELECTOR).forEach((themeColorMeta) => {
    themeColorMeta.setAttribute("content", BROWSER_BAR_COLORS[theme]);
  });
}

/**
 * Applies the saved theme before the browser paints, so there is no flash of
 * the wrong theme. If nothing is saved the attribute stays off and the
 * site is light — every visitor starts in light mode, whatever their OS setting.
 * The browser bar is tinted again once the document has loaded, in case the
 * theme-color meta tag comes after this script. Inlined in <head> by the root layout.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="dark")return;document.documentElement.setAttribute("${THEME_ATTRIBUTE}",t);var tint=function(){document.querySelectorAll('${THEME_COLOR_META_SELECTOR}').forEach(function(m){m.setAttribute("content","${BROWSER_BAR_COLORS.dark}")})};tint();document.addEventListener("DOMContentLoaded",tint)}catch(e){}})()`;
