import type { CSSProperties } from "react";
import { z } from "zod";

/*
 * How a photo sits in its frame on the site. "fill" covers the frame, cropping
 * what doesn't fit, centred on a focus point the admin picks; "whole" shows the
 * entire photo with a soft blurred copy filling the space around it.
 *
 * A filled photo can also be zoomed in around its focus point (100–200%).
 *
 * Stored as short text, e.g. "fill 50 30", "fill 50 30 140" or "whole", so one string column
 * (or one content-block field) holds it, and a form can send it as a hidden field.
 */

export type ImageFit = "fill" | "whole";

export type ImageFraming = {
  fit: ImageFit;
  /** The focus point, as a percentage across (0 = left) and down (0 = top). */
  focusX: number;
  focusY: number;
  /** How far the photo is zoomed in, as a percentage: 100 is no zoom. */
  zoomPercent: number;
};

export const MINIMUM_ZOOM_PERCENT = 100;
export const MAXIMUM_ZOOM_PERCENT = 200;

export const DEFAULT_IMAGE_FRAMING: ImageFraming = {
  fit: "fill",
  focusX: 50,
  focusY: 50,
  zoomPercent: MINIMUM_ZOOM_PERCENT,
};

const FRAMING_PATTERN = /^(?:whole|fill (\d{1,3}) (\d{1,3})(?: (\d{3}))?)$/;

export function serializeImageFraming(framing: ImageFraming): string {
  if (framing.fit === "whole") return "whole";
  const focus = `fill ${Math.round(framing.focusX)} ${Math.round(framing.focusY)}`;
  return framing.zoomPercent > MINIMUM_ZOOM_PERCENT ? `${focus} ${Math.round(framing.zoomPercent)}` : focus;
}

/** Anything missing or malformed falls back to filling the frame from the centre. */
export function parseImageFraming(serialized: string | null | undefined): ImageFraming {
  const match = serialized ? FRAMING_PATTERN.exec(serialized) : null;
  if (!match) return DEFAULT_IMAGE_FRAMING;
  if (serialized === "whole") return { ...DEFAULT_IMAGE_FRAMING, fit: "whole" };
  return {
    fit: "fill",
    focusX: Math.min(100, Number(match[1])),
    focusY: Math.min(100, Number(match[2])),
    zoomPercent: Math.min(MAXIMUM_ZOOM_PERCENT, Math.max(MINIMUM_ZOOM_PERCENT, Number(match[3] ?? MINIMUM_ZOOM_PERCENT))),
  };
}

/** For forms and content blocks: valid framing text, or empty for the default. */
export const imageFramingSchema = z
  .string()
  .trim()
  .refine((serialized) => serialized === "" || FRAMING_PATTERN.test(serialized), "Choose how the photo fits again.");

export function isZoomed(framing: ImageFraming): boolean {
  return framing.fit === "fill" && framing.zoomPercent > MINIMUM_ZOOM_PERCENT;
}

/**
 * Styles for a filled photo or video: centred on the focus point, and zoomed
 * in around it. The parent must clip, since a zoomed photo overflows its box.
 */
export function getFramingStyle(framing: ImageFraming): CSSProperties {
  const focusPosition = `${framing.focusX}% ${framing.focusY}%`;
  return {
    objectPosition: focusPosition,
    ...(isZoomed(framing) && { transform: `scale(${framing.zoomPercent / 100})`, transformOrigin: focusPosition }),
  };
}
