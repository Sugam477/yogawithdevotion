"use client";

import Image from "next/image";
import type { KeyboardEvent, PointerEvent } from "react";
import { FramedImage } from "@/components/ui/FramedImage";
import { joinClassNames } from "@/lib/class-names";
import {
  MAXIMUM_ZOOM_PERCENT,
  MINIMUM_ZOOM_PERCENT,
  parseImageFraming,
  serializeImageFraming,
  type ImageFit,
  type ImageFraming,
} from "@/lib/image-framing";

export type FramingPreview = {
  /** e.g. "Card", "Phone", "Laptop". */
  label: string;
  /** The frame's shape on the site, e.g. "aspect-[4/3]". */
  aspectClassName: string;
};

type ImageFramingEditorProps = {
  src: string;
  /** Stored framing text; empty means fill from the centre. */
  value: string;
  onChange: (value: string) => void;
  /** Every shape this photo appears in on the site, so she sees each one. */
  previews: FramingPreview[];
  /** Video can only fill its frame: no "show whole" option. */
  canShowWhole?: boolean;
};

const fitOptions: { fit: ImageFit; label: string; description: string }[] = [
  { fit: "fill", label: "Fill the frame", description: "Crops the edges. Tap and zoom to choose what stays in view." },
  { fit: "whole", label: "Show whole photo", description: "Nothing is cut. Spare space is filled with a soft blur." },
];

const KEYBOARD_STEP = 5;

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}

/**
 * Choose how a photo sits in its frame — fill and crop around a focus point,
 * or show it whole — with live previews in the exact shapes the site uses.
 * The previews render with the same component as the site, so there are no surprises.
 */
export function ImageFramingEditor({ src, value, onChange, previews, canShowWhole = true }: ImageFramingEditorProps) {
  const framing = parseImageFraming(value);

  function update(nextFraming: ImageFraming) {
    onChange(serializeImageFraming(nextFraming));
  }

  function setFocusFromPointer(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    update({
      ...framing,
      focusX: clampPercent(((event.clientX - bounds.left) / bounds.width) * 100),
      focusY: clampPercent(((event.clientY - bounds.top) / bounds.height) * 100),
    });
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    setFocusFromPointer(event);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) setFocusFromPointer(event);
  }

  // Arrow keys move the focus point, so it can be set without a mouse.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-KEYBOARD_STEP, 0],
      ArrowRight: [KEYBOARD_STEP, 0],
      ArrowUp: [0, -KEYBOARD_STEP],
      ArrowDown: [0, KEYBOARD_STEP],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    update({ ...framing, focusX: clampPercent(framing.focusX + move[0]), focusY: clampPercent(framing.focusY + move[1]) });
  }

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-line p-4 sm:p-5">
      {canShowWhole && (
        <div role="radiogroup" aria-label="How the photo fits" className="grid gap-2 sm:grid-cols-2">
          {fitOptions.map((option) => {
            const isChosen = framing.fit === option.fit;
            return (
              <button
                key={option.fit}
                type="button"
                role="radio"
                aria-checked={isChosen}
                onClick={() => update({ ...framing, fit: option.fit })}
                className={joinClassNames(
                  "rounded-lg border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron",
                  isChosen ? "border-saffron bg-saffron-soft" : "border-line hover:border-saffron-line",
                )}
              >
                <span className={joinClassNames("block text-sm font-semibold", isChosen ? "text-saffron-ink" : "text-ink")}>
                  {option.label}
                </span>
                <span className="mt-1 block text-xs text-muted">{option.description}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {framing.fit === "fill" && (
          <div>
            <p className="text-sm font-semibold text-ink">Tap the most important part</p>
            <div
              role="slider"
              tabIndex={0}
              aria-label="Focus point"
              aria-valuenow={framing.focusX}
              aria-valuetext={`${framing.focusX}% across, ${framing.focusY}% down`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onKeyDown={handleKeyDown}
              className="relative mt-3 w-fit max-w-full cursor-crosshair touch-none overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
            >
              <Image
                src={src}
                alt=""
                width={0}
                height={0}
                sizes="(min-width: 1024px) 30vw, 90vw"
                draggable={false}
                className="h-auto max-h-80 w-auto max-w-full select-none"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute size-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-on-saffron bg-saffron/40 shadow-lg ring-2 ring-saffron"
                style={{ left: `${framing.focusX}%`, top: `${framing.focusY}%` }}
              />
            </div>

            <label className="mt-5 block max-w-sm">
              <span className="flex items-center justify-between text-sm font-semibold text-ink">
                Zoom
                <span className="font-normal tabular-nums text-muted">{framing.zoomPercent}%</span>
              </span>
              <input
                type="range"
                min={MINIMUM_ZOOM_PERCENT}
                max={MAXIMUM_ZOOM_PERCENT}
                step={5}
                value={framing.zoomPercent}
                onChange={(event) => update({ ...framing, zoomPercent: Number(event.target.value) })}
                className="mt-2 h-11 w-full cursor-pointer accent-saffron"
              />
              <span className="block text-xs text-faint">Zooms in around the point you tapped.</span>
            </label>
          </div>
        )}

        <div>
          <p className="text-sm font-semibold text-ink">How it looks on the website</p>
          <div className="mt-3 flex flex-wrap items-start gap-4">
            {previews.map((preview) => (
              <figure key={preview.label} className="w-full max-w-xs flex-1 basis-40">
                <div className={joinClassNames("relative overflow-hidden rounded-lg border border-line bg-sand", preview.aspectClassName)}>
                  <FramedImage src={src} alt="" sizes="320px" framing={value} />
                </div>
                <figcaption className="mt-1.5 text-xs text-faint">{preview.label}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
