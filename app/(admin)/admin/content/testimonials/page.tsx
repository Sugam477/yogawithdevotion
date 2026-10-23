import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { TestimonialsContentForm } from "@/components/admin/content/TestimonialsContentForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsContentPage() {
  await requireAdminOrRedirect();
  const content = await getContentBlock("home.testimonials");

  return (
    <>
      <AdminPageHeading
        title="Testimonials"
        description="What students say about your classes."
        viewOnSiteHref="/"
      />
      <TestimonialsContentForm initialValue={content} />
    </>
  );
}
