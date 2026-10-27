import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { AboutContentForm } from "@/components/admin/content/AboutContentForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isMediaUploadEnabled } from "@/lib/env";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "About" };

export default async function AboutContentPage() {
  await requireAdminOrRedirect();
  const content = await getContentBlock("home.about");

  return (
    <>
      <AdminPageHeading
        title="About"
        description="Your introduction, what you teach and your portrait."
        viewOnSiteHref="/#about"
      />
      <AboutContentForm initialValue={content} isUploadEnabled={isMediaUploadEnabled} />
    </>
  );
}
