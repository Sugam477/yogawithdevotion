import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { ServicesContentForm } from "@/components/admin/content/ServicesContentForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesContentPage() {
  await requireAdminOrRedirect();
  const content = await getContentBlock("home.services");

  return (
    <>
      <AdminPageHeading
        title="Services"
        description="The service cards. Their link names are what the menu points to."
        viewOnSiteHref="/#services"
      />
      <ServicesContentForm initialValue={content} />
    </>
  );
}
