import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { HeroContentForm } from "@/components/admin/content/HeroContentForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isMediaUploadEnabled } from "@/lib/env";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "Hero" };

export default async function HeroContentPage() {
  await requireAdminOrRedirect();
  const content = await getContentBlock("home.hero");

  return (
    <>
      <AdminPageHeading
        title="Hero"
        description="Headline, introduction and background video at the top of the home page."
        viewOnSiteHref="/"
      />
      <HeroContentForm initialValue={content} isUploadEnabled={isMediaUploadEnabled} />
    </>
  );
}
