import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { WorkshopsContentForm } from "@/components/admin/content/WorkshopsContentForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isMediaUploadEnabled } from "@/lib/env";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "Workshops" };

export default async function WorkshopsContentPage() {
  await requireAdminOrRedirect();
  const content = await getContentBlock("home.workshops");

  return (
    <>
      <AdminPageHeading
        title="Workshops"
        description="The workshops and retreats invitation, with an optional background photo."
        viewOnSiteHref="/#workshops"
      />
      <WorkshopsContentForm initialValue={content} isUploadEnabled={isMediaUploadEnabled} />
    </>
  );
}
