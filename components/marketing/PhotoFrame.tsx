import Image from "next/image";
import type { ReactNode } from "react";
import { joinClassNames } from "@/lib/class-names";

export type Photo = { src: string; alt: string };

type PhotoFrameProps = {
  photo?: Photo;
  /** Shown until a real photograph is supplied. */
  placeholder: ReactNode;
  /** Passed to next/image so phones download a phone-sized file. */
  sizes: string;
  isPriority?: boolean;
  className?: string;
};

export function PhotoFrame({
  photo,
  placeholder,
  sizes,
  isPriority = false,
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
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          priority={isPriority}
          className="object-cover"
        />
      ) : (
        placeholder
      )}
    </div>
  );
}
