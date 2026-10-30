import Image from "next/image";
import { getObjectPosition, parseImageFraming } from "@/lib/image-framing";
import { joinClassNames } from "@/lib/class-names";

type FramedImageProps = {
  src: string;
  alt: string;
  /** Passed to next/image so phones download a phone-sized file. */
  sizes: string;
  /** Stored framing text from the admin ("fill 50 30", "whole"); empty means fill from the centre. */
  framing: string | null | undefined;
  preload?: boolean;
  /** Extra classes for the photo itself, e.g. a hover zoom. */
  className?: string;
};

/**
 * A photo filling its parent (which must be `relative` with a set shape),
 * framed the way the admin chose: cropped around her focus point, or shown
 * whole over a blurred copy of itself. The admin preview uses this too, so
 * what she sees while editing is exactly what visitors see.
 */
export function FramedImage({ src, alt, sizes, framing, preload = false, className }: FramedImageProps) {
  const imageFraming = parseImageFraming(framing);

  if (imageFraming.fit === "whole") {
    return (
      <>
        {/* The same file, already downloaded: costs nothing extra. */}
        <Image src={src} alt="" aria-hidden fill sizes={sizes} className="scale-110 object-cover opacity-70 blur-2xl" />
        <Image src={src} alt={alt} fill sizes={sizes} preload={preload} className={joinClassNames("object-contain", className)} />
      </>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      className={joinClassNames("object-cover", className)}
      style={{ objectPosition: getObjectPosition(imageFraming) }}
    />
  );
}
