import type { ComponentProps } from "react";
import { joinClassNames } from "@/lib/class-names";

// A padding class passed in replaces the default. Both in one class list would
// let the stylesheet's order decide, and p-6 beats p-0 there.
const OWN_PADDING_PATTERN = /(^|\s)p-\S+/;

export function Card({ className, ...divProps }: ComponentProps<"div">) {
  const hasOwnPadding = OWN_PADDING_PATTERN.test(className ?? "");
  return (
    <div
      className={joinClassNames(
        "rounded-xl border border-line bg-surface",
        !hasOwnPadding && "p-6",
        className,
      )}
      {...divProps}
    />
  );
}
