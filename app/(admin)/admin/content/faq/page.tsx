import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { FaqContentForm } from "@/components/admin/content/FaqContentForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqContentPage() {
  await requireAdminOrRedirect();
  const content = await getContentBlock("home.faq");

  return (
    <>
      <AdminPageHeading
        title="FAQ"
        description="Questions and answers near the bottom of the home page."
        viewOnSiteHref="/#faq"
      />
      <FaqContentForm initialValue={content} />
    </>
  );
}
