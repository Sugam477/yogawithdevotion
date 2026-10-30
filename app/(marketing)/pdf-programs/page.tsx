import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { PdfProgramCard, type PdfProgramCardData } from "@/components/marketing/PdfProgramCard";
import { BackLink } from "@/components/ui/BackLink";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatProductPriceLabels } from "@/lib/money";
import { getPublishedPdfPrograms, type PublicPdfProgram } from "@/lib/queries/pdf-programs";
import { baseOpenGraph, baseTwitter } from "@/lib/site-metadata";
import { summarizeText } from "@/lib/text";

const PAGE_TITLE = "PDF programs";
const PAGE_DESCRIPTION =
  "Practice guides to download and keep — yoga, Pilates and breathwork programs you can follow at your own pace.";
const CARD_SUMMARY_LENGTH = 140;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/pdf-programs" },
  openGraph: { ...baseOpenGraph, title: PAGE_TITLE, description: PAGE_DESCRIPTION, url: "/pdf-programs" },
  twitter: { ...baseTwitter, title: PAGE_TITLE, description: PAGE_DESCRIPTION },
};

const pageNumberSchema = z.coerce.number().int().min(1).catch(1);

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

export default async function PdfProgramsPage({ searchParams }: PageProps<"/pdf-programs">) {
  const pageNumber = pageNumberSchema.parse((await searchParams).page);
  const { pdfPrograms, pageCount } = await getPublishedPdfPrograms(pageNumber);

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

        {pageCount > 1 && (
          <nav aria-label="Program pages" className="mt-10 flex items-center justify-between text-sm">
            {pageNumber > 1 ? (
              <Link href={`/pdf-programs?page=${pageNumber - 1}`} className="min-h-11 py-3 font-semibold text-saffron-ink">
                ← Previous
              </Link>
            ) : (
              <span />
            )}
            <span className="text-muted">
              Page {pageNumber} of {pageCount}
            </span>
            {pageNumber < pageCount ? (
              <Link href={`/pdf-programs?page=${pageNumber + 1}`} className="min-h-11 py-3 font-semibold text-saffron-ink">
                Next →
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </Container>
    </section>
  );
}
