import type { ReactNode } from "react";
import { joinClassNames } from "@/lib/class-names";

export type BadgeTone = "neutral" | "success" | "accent";

const toneClassNames: Record<BadgeTone, string> = {
  neutral: "border-line bg-sand text-muted",
  success: "border-transparent bg-green-soft text-green-ink",
  accent: "border-saffron-line bg-saffron-soft text-saffron-ink",
};

type BadgeProps = {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
};

/** A short status label: "Published", "Draft", "Free preview". */
export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={joinClassNames(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        toneClassNames[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
