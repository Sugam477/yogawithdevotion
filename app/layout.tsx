import type { Metadata } from "next";
import { bodyFont, displayFont } from "@/lib/fonts";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "YogaWithDevotion",
    template: "%s — YogaWithDevotion",
  },
  description:
    "Yoga and sound healing, taught with devotion. Guided video courses, live online classes and personal sessions.",
  openGraph: {
    type: "website",
    siteName: "YogaWithDevotion",
  },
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
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
