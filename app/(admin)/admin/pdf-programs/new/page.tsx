import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { PdfProgramForm } from "@/components/admin/pdf-programs/PdfProgramForm";
import { emptyPdfProgramFormValues } from "@/components/admin/pdf-programs/pdf-program-form-values";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isMediaUploadEnabled, isPrivateFileStorageEnabled } from "@/lib/env";

export const metadata: Metadata = { title: "New PDF program" };

export default async function NewPdfProgramPage() {
  await requireAdminOrRedirect();

  return (
    <>
      <Link href="/admin/pdf-programs" className="mb-6 inline-block text-sm font-semibold text-saffron-ink">
        ← All PDF programs
      </Link>
      <AdminPageHeading
        title="New PDF program"
        description="It starts as a draft. Upload the PDF, then publish it when it's ready."
      />
      <PdfProgramForm
        pdfProgramId={null}
        initialValues={emptyPdfProgramFormValues}
        savedFileSizeInBytes={null}
        isMediaUploadEnabled={isMediaUploadEnabled}
        isPdfUploadEnabled={isPrivateFileStorageEnabled}
      />
    </>
  );
}
