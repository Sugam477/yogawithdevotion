import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brandColors } from "@/lib/brand-colors";
import { brandMarkSvg } from "@/lib/brand-mark";
import { DEFAULT_SHARE_IMAGE } from "@/lib/site-metadata";

/*
 * The default preview image for links shared on WhatsApp, Instagram and
 * elsewhere, used wherever a page has no photo of its own. The same for every
 * visitor, so the CDN keeps it for a day and the function rarely runs.
 */

const RING_DIAMETERS = [560, 440, 320];
const MARK_SIZE = 220;
const RINGS_CENTRE = { right: 150, top: 315 };
const BRAND_MARK_DATA_URL = `data:image/svg+xml;base64,${Buffer.from(
  brandMarkSvg({ circle: brandColors.saffron, figure: brandColors.background }),
).toString("base64")}`;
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
              right: RINGS_CENTRE.right - diameter / 2,
              top: RINGS_CENTRE.top - diameter / 2,
              width: diameter,
              height: diameter,
              borderRadius: "50%",
              border: `2px solid ${brandColors.saffron}`,
              opacity: 0.35,
            }}
          />
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img>, not next/image */}
        <img
          src={BRAND_MARK_DATA_URL}
          width={MARK_SIZE}
          height={MARK_SIZE}
          alt=""
          style={{
            position: "absolute",
            right: RINGS_CENTRE.right - MARK_SIZE / 2,
            top: RINGS_CENTRE.top - MARK_SIZE / 2,
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", maxWidth: 700 }}>
          <div style={{ fontSize: 24, letterSpacing: 5, color: brandColors.saffronInk }}>
            YOGA · PILATES · BREATHWORK · SOUND HEALING
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 92, lineHeight: 1, color: brandColors.ink }}>
            Yoga with
            <span style={{ marginLeft: 24, fontStyle: "italic", color: brandColors.saffronInk }}>Devotion</span>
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
