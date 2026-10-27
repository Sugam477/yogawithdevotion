import type { Metadata } from "next";
import { LegalDocumentPage } from "@/components/marketing/LegalDocumentPage";
import { LEGAL_DOCUMENTS } from "@/lib/content/legal-documents";
import { getContentBlock } from "@/lib/queries/content-blocks";

const legalDocument = LEGAL_DOCUMENTS.privacy;

export const metadata: Metadata = {
  title: legalDocument.title,
  alternates: { canonical: legalDocument.path },
};

export default async function PrivacyPolicyPage() {
  const content = await getContentBlock(legalDocument.blockKey);
  return <LegalDocumentPage title={legalDocument.title} content={content} />;
}
