import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { servicePagesPage } from "@/components/admin/admin-pages";
import { SERVICE_PAGES, SERVICE_PAGE_NAMES } from "@/lib/content/service-pages";
import { requireAdminOrRedirect } from "@/lib/entitlements";

export const metadata: Metadata = { title: servicePagesPage.label };

export default async function AdminServicePagesPage() {
  await requireAdminOrRedirect();

  return (
    <>
      <AdminPageHeading
        title={servicePagesPage.label}
        description="One page per service. These are the pages Google ranks for searches like “online yoga classes”, so write them in your own words."
      />
      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {SERVICE_PAGE_NAMES.map((servicePageName) => (
          <li key={servicePageName}>
            <Link
              href={`/admin/service-pages/${servicePageName}`}
              className="flex min-h-14 items-center justify-between gap-4 p-5 font-semibold text-ink hover:text-saffron-ink"
            >
              {SERVICE_PAGES[servicePageName].title}
              <ArrowRight size={18} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
