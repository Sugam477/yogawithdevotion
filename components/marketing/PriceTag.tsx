import { joinClassNames } from "@/lib/class-names";

type PriceTagProps = {
  /** Already formatted, e.g. "₹499 · $9". */
  priceLabel: string;
  /** The original price, shown crossed out; null when there is no discount. */
  compareAtLabel: string | null;
  className?: string;
};

export function PriceTag({ priceLabel, compareAtLabel, className }: PriceTagProps) {
  return (
    <p className={joinClassNames("flex flex-wrap items-baseline gap-x-3 gap-y-1", className)}>
      <span className="font-semibold text-ink">{priceLabel}</span>
      {compareAtLabel && (
        <span className="text-sm text-faint line-through">
          <span className="sr-only">Was </span>
          {compareAtLabel}
        </span>
      )}
    </p>
  );
}
