import { z } from "zod";

/*
 * How a photo sits in its frame on the site. "fill" covers the frame, cropping
 * what doesn't fit, centred on a focus point the admin picks; "whole" shows the
 * entire photo with a soft blurred copy filling the space around it.
 *
 * Stored as short text, e.g. "fill 50 30" or "whole", so one string column
 * (or one content-block field) holds it, and a form can send it as a hidden field.
 */

export type ImageFit = "fill" | "whole";

export type ImageFraming = {
  fit: ImageFit;
  /** The focus point, as a percentage across (0 = left) and down (0 = top). */
  focusX: number;
  focusY: number;
};

export const DEFAULT_IMAGE_FRAMING: ImageFraming = { fit: "fill", focusX: 50, focusY: 50 };

const FRAMING_PATTERN = /^(?:whole|fill (\d{1,3}) (\d{1,3}))$/;

export function serializeImageFraming(framing: ImageFraming): string {
  return framing.fit === "whole" ? "whole" : `fill ${Math.round(framing.focusX)} ${Math.round(framing.focusY)}`;
}

/** Anything missing or malformed falls back to filling the frame from the centre. */
export function parseImageFraming(serialized: string | null | undefined): ImageFraming {
  const match = serialized ? FRAMING_PATTERN.exec(serialized) : null;
  if (!match) return DEFAULT_IMAGE_FRAMING;
  if (serialized === "whole") return { ...DEFAULT_IMAGE_FRAMING, fit: "whole" };
  return { fit: "fill", focusX: Math.min(100, Number(match[1])), focusY: Math.min(100, Number(match[2])) };
}

/** For forms and content blocks: valid framing text, or empty for the default. */
export const imageFramingSchema = z
  .string()
  .trim()
  .refine((serialized) => serialized === "" || FRAMING_PATTERN.test(serialized), "Choose how the photo fits again.");

/** The CSS object-position for a framing's focus point. */
export function getObjectPosition(framing: ImageFraming): string {
  return `${framing.focusX}% ${framing.focusY}%`;
}
