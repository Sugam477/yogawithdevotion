import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PdfProgramCard, type PdfProgramCardData } from "@/components/marketing/PdfProgramCard";
import { BackLink } from "@/components/ui/BackLink";
import { Container } from "@/components/ui/Container";
import { PaginationNav } from "@/components/ui/PaginationNav";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getListPagePath } from "@/lib/list-pages";
import { formatProductPriceLabels } from "@/lib/money";
import { getPublishedPdfPrograms, type PublicPdfProgram } from "@/lib/queries/pdf-programs";
import { baseOpenGraph, baseTwitter } from "@/lib/site-metadata";
import { summarizeText } from "@/lib/text";

export const PDF_PROGRAMS_LIST_PATH = "/pdf-programs";
const PAGE_TITLE = "PDF programs";
const PAGE_DESCRIPTION =
  "Practice guides to download and keep — yoga, Pilates and breathwork programs you can follow at your own pace.";
const CARD_SUMMARY_LENGTH = 140;

/** Each page of the list is its own canonical address, so Google can reach every program. */
export function getPdfProgramListMetadata(pageNumber: number): Metadata {
  const title = pageNumber === 1 ? PAGE_TITLE : `${PAGE_TITLE} — page ${pageNumber}`;
  const path = getListPagePath(PDF_PROGRAMS_LIST_PATH, pageNumber);
  return {
    title,
    description: PAGE_DESCRIPTION,
    alternates: { canonical: path },
    openGraph: { ...baseOpenGraph, title, description: PAGE_DESCRIPTION, url: path },
    twitter: { ...baseTwitter, title, description: PAGE_DESCRIPTION },
  };
}

function toCardData(pdfProgram: PublicPdfProgram): PdfProgramCardData {
  return {
    slug: pdfProgram.slug,
    title: pdfProgram.title,
    summary: summarizeText(pdfProgram.description, CARD_SUMMARY_LENGTH),
    ...formatProductPriceLabels(pdfProgram),
    coverImageUrl: pdfProgram.coverImageUrl,
    coverImageFraming: pdfProgram.coverImageFraming,
  };
}

/** One page of the PDF programs: /pdf-programs, or /pdf-programs/page/2 and on. */
export async function PdfProgramList({ pageNumber }: { pageNumber: number }) {
  const { pdfPrograms, pageCount } = await getPublishedPdfPrograms(pageNumber);
  if (pageNumber > pageCount) notFound();

  return (
    <section className="pb-16 pt-6 md:pb-24 md:pt-10">
      <Container>
        <BackLink href="/" label="Home" className="mb-8" />
        <SectionHeading
          headingLevel="h1"
          eyebrow="PDF programs"
          title={
            <>
              Practise at your <em className="italic">own pace</em>
            </>
          }
          description="Guides to download once and keep. Follow along at home, whenever suits you."
        />

        {pdfPrograms.length === 0 ? (
          <p className="mt-14 rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
            New programs are on their way. Check back soon.
          </p>
        ) : (
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {pdfPrograms.map((pdfProgram) => (
              <li key={pdfProgram.id}>
                <PdfProgramCard pdfProgram={toCardData(pdfProgram)} />
              </li>
            ))}
          </ul>
        )}

        <PaginationNav label="Program pages" listPath={PDF_PROGRAMS_LIST_PATH} pageNumber={pageNumber} pageCount={pageCount} />
      </Container>
    </section>
  );
}
