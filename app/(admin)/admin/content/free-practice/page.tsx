import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { FreePracticeContentForm } from "@/components/admin/content/FreePracticeContentForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "Free practice" };

export default async function FreePracticeContentPage() {
  await requireAdminOrRedirect();
  const content = await getContentBlock("home.free-practice");

  return (
    <>
      <AdminPageHeading
        title="Free practice"
        description="Free YouTube videos shown as cards on the home page. Paste a link and the thumbnail is added for you. Hidden until there is at least one video."
        viewOnSiteHref="/#free-practice"
      />
      <FreePracticeContentForm initialValue={content} />
    </>
  );
}
