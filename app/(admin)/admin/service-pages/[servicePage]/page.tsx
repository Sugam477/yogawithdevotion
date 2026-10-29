import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { servicePagesPage } from "@/components/admin/admin-pages";
import { ServicePageForm } from "@/components/admin/content/ServicePageForm";
import { SERVICE_PAGES, SERVICE_PAGE_NAMES, type ServicePageName } from "@/lib/content/service-pages";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "Edit service page" };

const servicePageNameSchema = z.enum(SERVICE_PAGE_NAMES as [ServicePageName, ...ServicePageName[]]);

export default async function EditServicePage({ params }: PageProps<"/admin/service-pages/[servicePage]">) {
  await requireAdminOrRedirect();
  const parsedServicePageName = servicePageNameSchema.safeParse((await params).servicePage);
  if (!parsedServicePageName.success) notFound();

  const servicePage = SERVICE_PAGES[parsedServicePageName.data];
  const content = await getContentBlock(servicePage.blockKey);

  return (
    <>
      <Link href={servicePagesPage.href} className="mb-6 inline-block text-sm font-semibold text-saffron-ink">
        ← {servicePagesPage.label}
      </Link>
      <AdminPageHeading
        title={servicePage.title}
        description="Changes go live as soon as you save."
        viewOnSiteHref={servicePage.path}
      />
      <ServicePageForm blockKey={servicePage.blockKey} initialValue={content} />
    </>
  );
}
