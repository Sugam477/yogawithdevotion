import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { joinClassNames } from "@/lib/class-names";

type BackLinkProps = {
  href: string;
  label: string;
  className?: string;
};

/** "← Home", "← All video courses": the way back from an inner page, most needed on phones. */
export function BackLink({ href, label, className }: BackLinkProps) {
  return (
    <Link
      href={href}
      className={joinClassNames(
        "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-saffron-ink hover:underline",
        className,
      )}
    >
      <ArrowLeft size={16} aria-hidden /> {label}
    </Link>
  );
}
