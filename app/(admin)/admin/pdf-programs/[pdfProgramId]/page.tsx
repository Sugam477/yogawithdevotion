import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/ActionButton";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { PdfProgramForm } from "@/components/admin/pdf-programs/PdfProgramForm";
import { toPdfProgramFormValues } from "@/components/admin/pdf-programs/pdf-program-form-values";
import { Badge } from "@/components/ui/Badge";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isMediaUploadEnabled, isPrivateFileStorageEnabled } from "@/lib/env";
import { deletePdfProgramAction, setPdfProgramPublishedAction } from "@/lib/pdf-program-actions";
import { getPdfProgramForAdmin } from "@/lib/queries/pdf-programs";
import { recordIdSchema } from "@/lib/validations/course";

export const metadata: Metadata = { title: "Edit PDF program" };

export default async function EditPdfProgramPage({
  params,
}: PageProps<"/admin/pdf-programs/[pdfProgramId]">) {
  await requireAdminOrRedirect();
  const parsedPdfProgramId = recordIdSchema.safeParse((await params).pdfProgramId);
  if (!parsedPdfProgramId.success) notFound();
  const pdfProgram = await getPdfProgramForAdmin(parsedPdfProgramId.data);
  if (!pdfProgram) notFound();

  return (
    <>
      <Link href="/admin/pdf-programs" className="mb-6 inline-block text-sm font-semibold text-saffron-ink">
        ← All PDF programs
      </Link>
      <AdminPageHeading
        title={pdfProgram.title}
        description={
          pdfProgram.isPublished
            ? "Published — visitors can see this program."
            : "Draft — only you can see this program."
        }
        viewOnSiteHref={pdfProgram.isPublished ? `/pdf-programs/${pdfProgram.slug}` : undefined}
      />

      <div className="mb-12 flex flex-wrap items-start gap-3">
        <Badge tone={pdfProgram.isPublished ? "success" : "neutral"} className="mt-3">
          {pdfProgram.isPublished ? "Published" : "Draft"}
        </Badge>
        <ActionButton
          action={setPdfProgramPublishedAction.bind(null, pdfProgram.id, !pdfProgram.isPublished)}
          variant={pdfProgram.isPublished ? "outline" : "secondary"}
        >
          {pdfProgram.isPublished ? "Unpublish" : "Publish"}
        </ActionButton>
      </div>

      <section aria-labelledby="pdf-program-details-heading" className="mb-16">
        <h2 id="pdf-program-details-heading" className="mb-6 text-xl font-semibold text-ink">
          Details
        </h2>
        <PdfProgramForm
          pdfProgramId={pdfProgram.id}
          initialValues={toPdfProgramFormValues(pdfProgram)}
          savedFileSizeInBytes={pdfProgram.fileSizeInBytes}
          isMediaUploadEnabled={isMediaUploadEnabled}
          isPdfUploadEnabled={isPrivateFileStorageEnabled}
        />
      </section>

      <section aria-labelledby="danger-heading" className="rounded-xl border border-danger/40 p-6">
        <h2 id="danger-heading" className="text-lg font-semibold text-ink">
          Delete this PDF program
        </h2>
        <p className="mb-5 mt-2 max-w-prose text-sm text-muted">
          Removes it for good. To hide it but keep it for later, unpublish it instead.
        </p>
        <ActionButton
          action={deletePdfProgramAction.bind(null, pdfProgram.id)}
          confirmMessage={`Delete “${pdfProgram.title}”? This can't be undone.`}
        >
          Delete PDF program
        </ActionButton>
      </section>
    </>
  );
}
