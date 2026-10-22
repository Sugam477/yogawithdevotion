import type { ComponentProps } from "react";
import { joinClassNames } from "@/lib/class-names";

/** The page-width wrapper from DESIGN_SYSTEM.md §5. Every section's content sits inside one. */
export function Container({ className, ...divProps }: ComponentProps<"div">) {
  return (
    <div
      className={joinClassNames(
        "mx-auto w-full max-w-[1200px] px-5 md:px-10",
        className,
      )}
      {...divProps}
    />
  );
}
