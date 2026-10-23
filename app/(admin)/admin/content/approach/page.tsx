import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { ApproachContentForm } from "@/components/admin/content/ApproachContentForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "Approach" };

export default async function ApproachContentPage() {
  await requireAdminOrRedirect();
  const content = await getContentBlock("home.approach");

  return (
    <>
      <AdminPageHeading
        title="Approach"
        description="The quote and the principles behind your teaching."
        viewOnSiteHref="/#approach"
      />
      <ApproachContentForm initialValue={content} />
    </>
  );
}
