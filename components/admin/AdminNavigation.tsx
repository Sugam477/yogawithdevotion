"use client";

import { ArrowLeft, ChevronDown, House } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminOverviewPage, adminPageGroups, type AdminPage } from "@/components/admin/admin-pages";
import { joinClassNames } from "@/lib/class-names";

/**
 * A grouped sidebar on large screens. On phones and tablets the overview page
 * is the menu, so other pages show only a way back to it — not a long row of links.
 */
export function AdminNavigation() {
  const currentPath = usePathname();

  // Sections with sub-pages (a course, a lesson) stay highlighted on those pages too.
  function isCurrentPage(page: AdminPage) {
    return (
      currentPath === page.href ||
      (page.href !== adminOverviewPage.href && currentPath.startsWith(`${page.href}/`))
    );
  }

  function renderLink(page: AdminPage, isCompact = false) {
    const isCurrent = isCurrentPage(page);
    const Icon = page.icon;
    return (
      <li key={page.href}>
        <Link
          href={page.href}
          aria-current={isCurrent ? "page" : undefined}
          className={joinClassNames(
            "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron",
            isCompact && "pl-10",
            isCurrent ? "bg-saffron-soft text-saffron-ink" : "text-muted hover:bg-sand hover:text-ink",
          )}
        >
          {!isCompact && <Icon size={17} aria-hidden className="shrink-0" />}
          {page.label}
        </Link>
      </li>
    );
  }

  const isOnOverview = currentPath === adminOverviewPage.href;

  return (
    <>
      {!isOnOverview && (
        <Link
          href={adminOverviewPage.href}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-saffron-ink lg:hidden"
        >
          <ArrowLeft size={16} aria-hidden /> Admin overview
        </Link>
      )}

      <nav aria-label="Admin" className="hidden lg:block">
        <ul className="space-y-1">{renderLink(adminOverviewPage)}</ul>
        {adminPageGroups.map((group) => {
          const subsection = group.subsection;
          const isSubsectionCurrent = subsection?.pages.some(isCurrentPage) ?? false;
          return (
            <div key={group.title} className="mt-6">
              <p className="px-3 pb-2 text-xs font-bold uppercase tracking-[0.18em] text-faint">{group.title}</p>
              <ul className="space-y-1">
                {group.pages.map((page) => renderLink(page))}
              </ul>
              {subsection && (
                // Closed by default so nine section editors don't crowd the menu; open while editing one.
                <details open={isSubsectionCurrent} className="group/home mt-1">
                  <summary className="flex min-h-10 cursor-pointer list-none items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted hover:bg-sand hover:text-ink [&::-webkit-details-marker]:hidden">
                    <House size={17} aria-hidden className="shrink-0" />
                    {subsection.title}
                    <ChevronDown size={16} aria-hidden className="ml-auto transition-transform group-open/home:rotate-180" />
                  </summary>
                  <ul className="mt-1 space-y-1">{subsection.pages.map((page) => renderLink(page, true))}</ul>
                </details>
              )}
            </div>
          );
        })}
      </nav>
    </>
  );
}
