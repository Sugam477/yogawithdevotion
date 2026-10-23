import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { Eyebrow } from "@/components/ui/Eyebrow";

type AdminPageHeadingProps = {
  title: string;
  description: string;
  /** Where on the public site this content appears. */
  viewOnSiteHref?: string;
};

export function AdminPageHeading({ title, description, viewOnSiteHref }: AdminPageHeadingProps) {
  return (
    <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <Eyebrow className="mb-3">Admin</Eyebrow>
        <h1 className="font-display text-4xl text-ink md:text-5xl">{title}</h1>
        <p className="mt-3 max-w-prose text-muted">{description}</p>
      </div>
      {viewOnSiteHref && (
        <Link
          href={viewOnSiteHref}
          target="_blank"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-saffron-ink hover:underline"
        >
          View on site <ExternalLink size={16} aria-hidden />
        </Link>
      )}
    </div>
  );
}
