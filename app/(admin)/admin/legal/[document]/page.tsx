import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { LegalDocumentForm } from "@/components/admin/content/LegalDocumentForm";
import { LEGAL_DOCUMENTS, LEGAL_DOCUMENT_NAMES, type LegalDocumentName } from "@/lib/content/legal-documents";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = { title: "Edit legal page" };

const documentNameSchema = z.enum(LEGAL_DOCUMENT_NAMES as [LegalDocumentName, ...LegalDocumentName[]]);

export default async function EditLegalPage({ params }: PageProps<"/admin/legal/[document]">) {
  await requireAdminOrRedirect();
  const parsedDocumentName = documentNameSchema.safeParse((await params).document);
  if (!parsedDocumentName.success) notFound();

  const legalDocument = LEGAL_DOCUMENTS[parsedDocumentName.data];
  const content = await getContentBlock(legalDocument.blockKey);

  return (
    <>
      <Link href="/admin/legal" className="mb-6 inline-block text-sm font-semibold text-saffron-ink">
        ← Legal pages
      </Link>
      <AdminPageHeading
        title={legalDocument.title}
        description="Changes go live as soon as you save."
        viewOnSiteHref={legalDocument.path}
      />
      <LegalDocumentForm blockKey={legalDocument.blockKey} initialValue={content} />
    </>
  );
}
