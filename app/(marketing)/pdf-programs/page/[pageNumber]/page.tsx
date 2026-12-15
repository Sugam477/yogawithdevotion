import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { features } from "@/lib/features";
import { Suspense } from "react";
import { PdfProgramList, getPdfProgramListMetadata } from "@/app/(marketing)/pdf-programs/_components/PdfProgramList";
import { PageLoading } from "@/components/ui/loading/PageLoading";
import { getListPageParams, listPageNumberSchema } from "@/lib/list-pages";
import { getPublishedPdfPrograms } from "@/lib/queries/pdf-programs";

/** Every page that exists is built ahead; a new one renders on first visit, then stays cached. */
export async function generateStaticParams() {
  // Switched off (lib/features.ts): the layout answers not found, so build only page 1's shell.
  if (!features.pdfPrograms) return getListPageParams(1);
  const { pageCount } = await getPublishedPdfPrograms(1);
  return getListPageParams(pageCount);
}

export async function generateMetadata({ params }: PageProps<"/pdf-programs/page/[pageNumber]">): Promise<Metadata> {
  if (!features.pdfPrograms) return { robots: { index: false } };
  const parsedPageNumber = listPageNumberSchema.safeParse((await params).pageNumber);
  return parsedPageNumber.success ? getPdfProgramListMetadata(parsedPageNumber.data) : { robots: { index: false } };
}

export default function PdfProgramListPage({ params }: PageProps<"/pdf-programs/page/[pageNumber]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <PdfProgramListPageContent params={params} />
    </Suspense>
  );
}

async function PdfProgramListPageContent({ params }: Pick<PageProps<"/pdf-programs/page/[pageNumber]">, "params">) {
  const parsedPageNumber = listPageNumberSchema.safeParse((await params).pageNumber);
  if (!parsedPageNumber.success) notFound();
  return <PdfProgramList pageNumber={parsedPageNumber.data} />;
}
