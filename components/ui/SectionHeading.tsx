import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { joinClassNames } from "@/lib/class-names";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  isCentered?: boolean;
  /** "h1" when this heading opens the page, so every page has exactly one h1. */
  headingLevel?: "h1" | "h2";
  className?: string;
};

/** Eyebrow, serif heading and an optional intro — the opening of every page section. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  isCentered = false,
  headingLevel: HeadingTag = "h2",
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
      <HeadingTag className="font-display text-4xl leading-[1.02] text-ink md:text-5xl lg:text-6xl">
        {title}
      </HeadingTag>
      {description && (
        <p className="mt-5 text-lg leading-relaxed text-muted">{description}</p>
      )}
    </div>
  );
}
