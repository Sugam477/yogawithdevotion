import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { ContactContentForm } from "@/components/admin/content/ContactContentForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "Contact details" };

export default async function ContactContentPage() {
  await requireAdminOrRedirect();
  const content = await getContentBlock("site.contact");

  return (
    <>
      <AdminPageHeading
        title="Contact details"
        description="Shown in the contact section and the footer of every page."
        viewOnSiteHref="/#contact"
      />
      <ContactContentForm initialValue={content} />
    </>
  );
}
