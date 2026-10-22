import type { ComponentProps } from "react";
import { joinClassNames } from "@/lib/class-names";

export function Card({ className, ...divProps }: ComponentProps<"div">) {
  return (
    <div
      className={joinClassNames(
        "rounded-xl border border-line bg-surface p-6",
        className,
      )}
      {...divProps}
    />
  );
}
