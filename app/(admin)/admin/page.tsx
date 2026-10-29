import { ArrowRight } from "lucide-react";
import Link from "next/link";
import {
  contentEditorPages,
  coursesPage,
  legalPagesPage,
  pdfProgramsPage,
  salesPage,
  schedulePage,
  servicePagesPage,
  sessionsPage,
  studentsPage,
  studioEssentialsPage,
} from "@/components/admin/admin-pages";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { requireAdminOrRedirect } from "@/lib/entitlements";

export default async function AdminHomePage() {
  // Checked here as well as in the layout: a layout does not re-run on every
  // navigation, so a page never relies on it alone.
  const admin = await requireAdminOrRedirect();

  return (
    <>
      <AdminPageHeading
        title={admin.name ? `Hello, ${admin.name}` : "Hello"}
        description="Change what the website says. Edits go live as soon as you save."
        viewOnSiteHref="/"
      />
      <ul className="grid gap-4 sm:grid-cols-2">
        {[salesPage, studentsPage, schedulePage, sessionsPage, pdfProgramsPage, coursesPage, studioEssentialsPage, servicePagesPage, legalPagesPage, ...contentEditorPages].map((page) => (
          <li key={page.href}>
            <Link
              href={page.href}
              className="group flex h-full flex-col rounded-xl border border-line bg-surface p-6 transition-colors hover:border-saffron-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
            >
              <span className="flex items-center justify-between gap-3 text-lg font-semibold text-ink">
                {page.label}
                <ArrowRight
                  size={18}
                  className="text-saffron-ink transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </span>
              <span className="mt-2 text-sm leading-relaxed text-muted">{page.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
