import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { TimetableContentForm } from "@/components/admin/content/TimetableContentForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "Weekly classes" };

export default async function TimetableContentPage() {
  await requireAdminOrRedirect();
  const content = await getContentBlock("home.timetable");

  return (
    <>
      <AdminPageHeading
        title="Weekly classes"
        description="Your regular classes, repeated every week. Times are India time (IST). For one-off dates, use Schedule."
        viewOnSiteHref="/#classes"
      />
      <TimetableContentForm initialValue={content} />
    </>
  );
}
