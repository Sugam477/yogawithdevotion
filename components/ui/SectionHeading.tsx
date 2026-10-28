import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { joinClassNames } from "@/lib/class-names";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  isCentered?: boolean;
  className?: string;
};

/** Eyebrow, serif h2 and an optional intro — the opening of every page section. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  isCentered = false,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={joinClassNames(
        "reveal max-w-2xl",
        isCentered && "mx-auto text-center",
        className,
      )}
    >
      <Eyebrow className="mb-4">{eyebrow}</Eyebrow>
      <h2 className="font-display text-4xl leading-[1.02] text-ink md:text-5xl lg:text-6xl">
        {title}
      </h2>
      {description && (
        <p className="mt-5 text-lg leading-relaxed text-muted">{description}</p>
      )}
    </div>
  );
}
