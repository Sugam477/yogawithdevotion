import {
  BRAND_CIRCLE_CENTRE,
  BRAND_CIRCLE_RADIUS,
  BRAND_FIGURE_PATH,
  BRAND_MARK_VIEWBOX,
} from "@/lib/brand-mark";
import { joinClassNames } from "@/lib/class-names";

type BrandMarkProps = {
  className?: string;
};

/**
 * The saffron circle with the meditating figure cut out of it: the figure takes
 * the page colour, so it reads as cream in light mode and deep brown in dark,
 * with no second artwork. Decorative: the wordmark next to it carries the name.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox={BRAND_MARK_VIEWBOX}
      aria-hidden
      focusable="false"
      className={joinClassNames("shrink-0", className)}
    >
      <circle
        cx={BRAND_CIRCLE_CENTRE}
        cy={BRAND_CIRCLE_CENTRE}
        r={BRAND_CIRCLE_RADIUS}
        className="fill-saffron"
      />
      <path d={BRAND_FIGURE_PATH} fillRule="evenodd" className="fill-bg" />
    </svg>
  );
}
