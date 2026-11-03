import { Figtree, Instrument_Serif } from "next/font/google";

export const displayFont = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  // "optional", not "swap": its size-matched fallback is built on Times New Roman,
  // which Android phones don't have, so a late swap made headings re-wrap and the
  // page jump (layout shift 0.2 on articles). Now a heading never changes font
  // mid-read; on a very slow first visit it keeps the system serif for that page.
  display: "optional",
});

export const bodyFont = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});
