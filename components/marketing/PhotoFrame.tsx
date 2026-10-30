import type { ReactNode } from "react";
import { FramedImage } from "@/components/ui/FramedImage";
import { joinClassNames } from "@/lib/class-names";

/** `framing` is how the admin chose to fit it ("fill 50 30", "whole"); empty fills from the centre. */
export type Photo = { src: string; alt: string; framing?: string };

type PhotoFrameProps = {
  photo?: Photo;
  /** Shown until a real photograph is supplied. */
  placeholder: ReactNode;
  /** Passed to next/image so phones download a phone-sized file. */
  sizes: string;
  /** Preload above-the-fold images; Next 16 replaced `priority` with `preload`. */
  shouldPreload?: boolean;
  className?: string;
};

export function PhotoFrame({
  photo,
  placeholder,
  sizes,
  shouldPreload = false,
  className,
}: PhotoFrameProps) {
  return (
    <div
      className={joinClassNames(
        "relative overflow-hidden rounded-[22px]",
        className,
      )}
    >
      {photo ? (
        <FramedImage src={photo.src} alt={photo.alt} sizes={sizes} framing={photo.framing} preload={shouldPreload} />
      ) : (
        placeholder
      )}
    </div>
  );
}
