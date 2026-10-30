import { Star } from "lucide-react";
import { joinClassNames } from "@/lib/class-names";

type StarRatingProps = {
  /** 1–5; fractions (4.9) fill the nearest whole star. */
  rating: number;
  size?: number;
  className?: string;
};

/** Five saffron stars, filled up to the rating. Read out as "Rated 5 out of 5". */
export function StarRating({ rating, size = 18, className }: StarRatingProps) {
  const filledStarCount = Math.round(rating);
  return (
    <span role="img" aria-label={`Rated ${rating} out of 5`} className={joinClassNames("inline-flex gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((starNumber) => (
        <Star
          key={starNumber}
          size={size}
          aria-hidden
          className={starNumber <= filledStarCount ? "fill-saffron text-saffron" : "text-saffron-line"}
        />
      ))}
    </span>
  );
}
