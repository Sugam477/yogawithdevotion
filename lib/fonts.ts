import { Figtree, Instrument_Serif } from "next/font/google";

export const displayFont = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const bodyFont = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});
