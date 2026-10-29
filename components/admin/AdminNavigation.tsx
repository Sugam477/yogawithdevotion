"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  adminOverviewPage,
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
  type AdminPage,
} from "@/components/admin/admin-pages";
import { joinClassNames } from "@/lib/class-names";

/** Sidebar on large screens; a scrollable row of links on phones and tablets. */
export function AdminNavigation() {
  const currentPath = usePathname();

  function renderLink(page: AdminPage) {
    // Sections with sub-pages (a course, a lesson) stay highlighted on those pages too.
    const isCurrent =
      currentPath === page.href ||
      (page.href !== adminOverviewPage.href && currentPath.startsWith(`${page.href}/`));
    return (
      <li key={page.href} className="shrink-0">
        <Link
          href={page.href}
          aria-current={isCurrent ? "page" : undefined}
          className={joinClassNames(
            "flex min-h-11 items-center whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron lg:rounded-lg",
            isCurrent
              ? "bg-saffron-soft text-saffron-ink"
              : "text-muted hover:bg-sand hover:text-ink",
          )}
        >
          {page.label}
        </Link>
      </li>
    );
  }

  return (
    <nav aria-label="Admin" className="-mx-5 overflow-x-auto px-5 lg:mx-0 lg:overflow-visible lg:px-0">
      <ul className="flex gap-1 lg:flex-col">
        {renderLink(adminOverviewPage)}
        {renderLink(salesPage)}
        {renderLink(studentsPage)}
        {renderLink(schedulePage)}
        {renderLink(sessionsPage)}
        {renderLink(pdfProgramsPage)}
        {renderLink(coursesPage)}
        {renderLink(studioEssentialsPage)}
        {renderLink(servicePagesPage)}
        {renderLink(legalPagesPage)}
        <li className="hidden px-4 pb-1 pt-5 text-xs font-bold uppercase tracking-[0.18em] text-faint lg:block">
          Home page
        </li>
        {contentEditorPages.map(renderLink)}
      </ul>
    </nav>
  );
}
