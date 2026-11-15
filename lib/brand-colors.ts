/*
 * The design tokens as plain values, for the places CSS variables can't reach:
 * email HTML (lib/email-template.ts), the generated share image
 * (app/opengraph-image.tsx) and the phone browser bar colour (app/layout.tsx, lib/theme.ts). Components never import this — they
 * use the Tailwind tokens. Keep in step with :root in app/globals.css.
 */
export const brandColors = {
  background: "#fbf6ef",
  sand: "#f3ebdf",
  surface: "#ffffff",
  ink: "#1e1713",
  muted: "#6b5a4e",
  faint: "#80695a",
  line: "#e7dccc",
  saffron: "#e8862b",
  saffronInk: "#9a5411",
  onSaffron: "#16110e",
  // The dark theme's background, for the browser bar in dark mode.
  darkBackground: "#14110e",
} as const;
