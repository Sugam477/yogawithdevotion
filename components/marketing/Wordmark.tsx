import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";

/** The logo: the brand mark and the name, linking home. Used in every header and the footer. */
export function Wordmark() {
  return (
    <Link
      href="/"
      className="group inline-flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-saffron"
    >
      <BrandMark className="size-9 transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none sm:size-10" />
      <span className="whitespace-nowrap font-display text-[1.3rem] leading-none tracking-[-0.01em] text-ink sm:text-2xl">
        Yoga with <em className="italic text-saffron-ink">Devotion</em>
      </span>
    </Link>
  );
}
