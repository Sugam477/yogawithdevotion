import { ArrowRight, Download, FileText } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { features } from "@/lib/features";
import { Suspense } from "react";
import { BuyButton } from "@/components/marketing/BuyButton";
import { PriceTag } from "@/components/marketing/PriceTag";
import { FramedImage } from "@/components/ui/FramedImage";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { BackLink } from "@/components/ui/BackLink";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ProductDetailLoading } from "@/components/ui/loading/ProductDetailLoading";
import { contactLink, pdfProgramsLink } from "@/lib/content/navigation";
import { isRazorpayCheckoutEnabled } from "@/lib/env";
import { formatFileSize } from "@/lib/file-size";
import { formatProductPriceLabels } from "@/lib/money";
import {
  getPublishedPdfProgramBySlug,
  getPublishedPdfProgramSlugs,
} from "@/lib/queries/pdf-programs";
import { DEFAULT_SHARE_IMAGE, baseOpenGraph, baseTwitter } from "@/lib/site-metadata";
import { getPdfProgramStructuredData, serializeStructuredData } from "@/lib/structured-data";
import { splitIntoParagraphs, summarizeText } from "@/lib/text";
import { courseSlugSchema } from "@/lib/validations/course";

const META_DESCRIPTION_LENGTH = 155;

/** Published programs are rendered at build time; new ones render on first visit, then stay cached. */
export async function generateStaticParams() {
  // Switched off (lib/features.ts): the layout answers not found, so build nothing real.
  if (!features.pdfPrograms) return [{ slug: "placeholder" }];
  const pdfPrograms = await getPublishedPdfProgramSlugs();
  // Cache Components needs at least one entry to validate the route at build time.
  return pdfPrograms.length > 0
    ? pdfPrograms.map((pdfProgram) => ({ slug: pdfProgram.slug }))
    : [{ slug: "placeholder" }];
}

async function getPdfProgramFromParams(params: Promise<{ slug: string }>) {
  const parsedSlug = courseSlugSchema.safeParse((await params).slug);
  return parsedSlug.success ? getPublishedPdfProgramBySlug(parsedSlug.data) : null;
}

export async function generateMetadata({ params }: PageProps<"/pdf-programs/[slug]">): Promise<Metadata> {
  if (!features.pdfPrograms) return { robots: { index: false } };
  const pdfProgram = await getPdfProgramFromParams(params);
  if (!pdfProgram) return { title: "PDF program not found", robots: { index: false } };

  const description = summarizeText(pdfProgram.description, META_DESCRIPTION_LENGTH);
  const path = `/pdf-programs/${pdfProgram.slug}`;
  const images = pdfProgram.coverImageUrl ? [{ url: pdfProgram.coverImageUrl }] : [DEFAULT_SHARE_IMAGE];
  return {
    title: pdfProgram.title,
    description,
    alternates: { canonical: path },
    openGraph: { ...baseOpenGraph, title: pdfProgram.title, description, url: path, images },
    twitter: { ...baseTwitter, title: pdfProgram.title, description, images },
  };
}

// Reading the URL inside a boundary keeps client navigation instant; prerendered
// slugs still ship as complete static HTML.
export default function PdfProgramPage({ params }: PageProps<"/pdf-programs/[slug]">) {
  return (
    <Suspense fallback={<ProductDetailLoading />}>
      <PdfProgramContent params={params} />
    </Suspense>
  );
}

async function PdfProgramContent({ params }: Pick<PageProps<"/pdf-programs/[slug]">, "params">) {
  const pdfProgram = await getPdfProgramFromParams(params);
  if (!pdfProgram) notFound();

  const { priceLabel, compareAtLabel } = formatProductPriceLabels(pdfProgram);
  const structuredData = getPdfProgramStructuredData(pdfProgram);

  return (
    <article className="py-12 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeStructuredData(structuredData) }}
      />
      <Container>
        <BackLink href={pdfProgramsLink.href} label="All PDF programs" className="mb-10" />

        <div className="grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-16">
          <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-line bg-sand">
            {pdfProgram.coverImageUrl ? (
              <FramedImage
                src={pdfProgram.coverImageUrl}
                alt=""
                sizes="(min-width: 768px) 40vw, 100vw"
                framing={pdfProgram.coverImageFraming}
                preload
              />
            ) : (
              <span className="grid h-full place-items-center text-saffron-ink">
                <FileText size={56} aria-hidden />
              </span>
            )}
          </div>

          <div>
            <Eyebrow className="mb-4">PDF program</Eyebrow>
            <h1 className="font-display text-4xl leading-[1.05] text-ink md:text-5xl">{pdfProgram.title}</h1>

            <Card className="mt-8">
              <PriceTag priceLabel={priceLabel} compareAtLabel={compareAtLabel} className="text-2xl" />
              <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                <Download size={16} aria-hidden />
                Instant download, yours to keep
                {pdfProgram.fileSizeInBytes !== null && ` · PDF, ${formatFileSize(pdfProgram.fileSizeInBytes)}`}
              </p>
              {isRazorpayCheckoutEnabled ? (
                <div className="mt-6">
                  <BuyButton productType="pdf-program" productId={pdfProgram.id} label="Buy and download" />
                </div>
              ) : (
                <ButtonLink href={contactLink.href} className="mt-6 w-full sm:w-auto">
                  Enquire to buy <ArrowRight size={18} aria-hidden />
                </ButtonLink>
              )}
            </Card>

            <div className="mt-10 space-y-5 text-lg leading-relaxed text-muted">
              {splitIntoParagraphs(pdfProgram.description).map((paragraph) => (
                <p key={paragraph} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </article>
  );
}
