/*
 * The light-theme design tokens as plain values, for the two places CSS
 * variables can't reach: email HTML (lib/email-template.ts) and the generated
 * share image (app/opengraph-image.tsx). Components never import this — they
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
} as const;
