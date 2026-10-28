import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brandColors } from "@/lib/brand-colors";
import { DEFAULT_SHARE_IMAGE } from "@/lib/site-metadata";

/*
 * The default preview image for links shared on WhatsApp, Instagram and
 * elsewhere, used wherever a page has no photo of its own. The same for every
 * visitor, so the CDN keeps it for a day and the function rarely runs.
 */

const RING_DIAMETERS = [520, 400, 280, 160];
const CDN_CACHE_CONTROL = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";

async function readDisplayFont(fileName: string) {
  return readFile(join(process.cwd(), "assets/fonts", fileName));
}

export async function GET() {
  const [regularFont, italicFont] = await Promise.all([
    readDisplayFont("InstrumentSerif-Regular.ttf"),
    readDisplayFont("InstrumentSerif-Italic.ttf"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: brandColors.background,
          padding: "80px 88px",
          fontFamily: "Instrument Serif",
        }}
      >
        {RING_DIAMETERS.map((diameter) => (
          <div
            key={diameter}
            style={{
              position: "absolute",
              right: 110 - diameter / 2,
              top: 315 - diameter / 2,
              width: diameter,
              height: diameter,
              borderRadius: "50%",
              border: `2px solid ${brandColors.saffron}`,
              opacity: 0.35,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            right: 86,
            top: 291,
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: brandColors.saffron,
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", maxWidth: 660 }}>
          <div style={{ fontSize: 24, letterSpacing: 5, color: brandColors.saffronInk }}>
            YOGA · PILATES · BREATHWORK · SOUND HEALING
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 112, lineHeight: 1, color: brandColors.ink }}>
            YogaWith
            {/* Italic glyphs carry extra left space; pull it in so the wordmark reads as one word. */}
            <span style={{ marginLeft: -8, fontStyle: "italic", color: brandColors.saffronInk }}>Devotion</span>
          </div>
          <div style={{ marginTop: 32, fontSize: 38, lineHeight: 1.25, color: brandColors.muted }}>
            Yoga, movement & holistic wellness — courses, live classes and one-to-one sessions.
          </div>
        </div>
      </div>
    ),
    {
      width: DEFAULT_SHARE_IMAGE.width,
      height: DEFAULT_SHARE_IMAGE.height,
      fonts: [
        { name: "Instrument Serif", data: regularFont, style: "normal", weight: 400 },
        { name: "Instrument Serif", data: italicFont, style: "italic", weight: 400 },
      ],
      headers: { "Cache-Control": CDN_CACHE_CONTROL },
    },
  );
}
