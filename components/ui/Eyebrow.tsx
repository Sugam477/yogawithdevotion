import type { ComponentProps } from "react";
import { joinClassNames } from "@/lib/class-names";

/** The small uppercase label that sits above a heading. */
export function Eyebrow({ className, ...paragraphProps }: ComponentProps<"p">) {
  return (
    <p
      className={joinClassNames(
        "text-xs font-bold uppercase tracking-[0.18em] text-saffron-ink",
        className,
      )}
      {...paragraphProps}
    />
  );
}
