import type { ReactNode } from "react";
import { Carousel } from "@/components/ui/Carousel";

/** A full row on desktop. Fewer cards than this are centred; more become a carousel. */
export const CARDS_PER_ROW = 3;

type CardRowProps = {
  /** Names the carousel for screen readers, e.g. "Student testimonials". */
  label: string;
  items: { key: string; card: ReactNode }[];
};

/**
 * A row of cards that suits however many the admin has added: one or two sit
 * centred instead of leaving a gap, a full row is a grid, and more than that
 * swipes as a carousel. Pair with `isCarouselRow` to lay out the heading above.
 */
export function CardRow({ label, items }: CardRowProps) {
  if (isCarouselRow(items.length)) {
    return (
      <Carousel label={label}>
        {items.map((item) => (
          <li
            key={item.key}
            // A sliver of the next card shows on phones, hinting that the row swipes.
            className="flex shrink-0 basis-[85%] snap-start sm:basis-[calc((100%-1.25rem)/2)] lg:basis-[calc((100%-2.5rem)/3)]"
          >
            {item.card}
          </li>
        ))}
      </Carousel>
    );
  }

  return (
    <ul className="mt-14 flex flex-wrap justify-center gap-5">
      {items.map((item) => (
        <li
          key={item.key}
          className="flex w-full md:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]"
        >
          {item.card}
        </li>
      ))}
    </ul>
  );
}

export function isCarouselRow(cardCount: number): boolean {
  return cardCount > CARDS_PER_ROW;
}

/** The heading is centred too when the cards below don't fill a row. */
export function isPartialRow(cardCount: number): boolean {
  return cardCount < CARDS_PER_ROW;
}
