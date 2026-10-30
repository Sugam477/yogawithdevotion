import type { Metadata, Viewport } from "next";
import { SkipLink } from "@/components/ui/SkipLink";
import { brandColors } from "@/lib/brand-colors";
import { env } from "@/lib/env";
import { bodyFont, displayFont } from "@/lib/fonts";
import { baseOpenGraph, baseTwitter, SITE_NAME } from "@/lib/site-metadata";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

/** Tints the phone's browser bar to match the page, in light and dark. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: brandColors.background },
    { media: "(prefers-color-scheme: dark)", color: brandColors.darkBackground },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s — ${SITE_NAME}`,
  },
  description:
    "Yoga and sound healing, taught with devotion. Guided video courses, live online classes and personal sessions.",
  openGraph: baseOpenGraph,
  twitter: baseTwitter,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${displayFont.variable} ${bodyFont.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <SkipLink />
        {children}
      </body>
    </html>
  );
}
