import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { StudioEssentialsContentForm } from "@/components/admin/content/StudioEssentialsContentForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isMediaUploadEnabled } from "@/lib/env";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "Studio essentials" };

export default async function StudioEssentialsAdminPage() {
  await requireAdminOrRedirect();
  const content = await getContentBlock("shop.essentials");

  return (
    <>
      <AdminPageHeading
        title="Studio essentials"
        description="Products you use and recommend, with your affiliate links. Grouped by category on the website."
        viewOnSiteHref="/studio-essentials"
      />
      <StudioEssentialsContentForm initialValue={content} isUploadEnabled={isMediaUploadEnabled} />
    </>
  );
}
