export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";
export const THEME_ATTRIBUTE = "data-theme";

/**
 * Applies the saved theme before the browser paints, so there is no flash of
 * the wrong theme. If nothing is saved we leave the attribute off and let
 * prefers-color-scheme decide. Inlined in <head> by the root layout.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="dark"||t==="light"){document.documentElement.setAttribute("${THEME_ATTRIBUTE}",t)}}catch(e){}})()`;
