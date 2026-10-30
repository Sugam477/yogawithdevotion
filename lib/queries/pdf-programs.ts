import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import type { MoveDirection } from "@/lib/validations/course";
import type { PdfProgramFields } from "@/lib/validations/pdf-program";

export const ADMIN_PDF_PROGRAMS_PAGE_SIZE = 20;
export const PUBLIC_PDF_PROGRAMS_PAGE_SIZE = 12;

/** Expired after every PDF program change; public queries tag themselves with it. */
export const PDF_PROGRAMS_CACHE_TAG = "pdf-programs";

// What a public page may show. Deliberately no fileStorageKey: you cannot leak
// what you never loaded (CONVENTIONS.md §1).
const publicPdfProgramSelect = {
  id: true,
  slug: true,
  title: true,
  description: true,
  priceInPaise: true,
  priceInCents: true,
  compareAtInPaise: true,
  compareAtInCents: true,
  coverImageUrl: true,
  coverImageFraming: true,
  fileSizeInBytes: true,
} as const;

export async function getPublishedPdfPrograms(pageNumber: number) {
  "use cache";
  cacheLife("max");
  cacheTag(PDF_PROGRAMS_CACHE_TAG);

  const where = { isPublished: true };
  const [pdfPrograms, totalPdfProgramCount] = await db.$transaction([
    db.pdfProgram.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      skip: (pageNumber - 1) * PUBLIC_PDF_PROGRAMS_PAGE_SIZE,
      take: PUBLIC_PDF_PROGRAMS_PAGE_SIZE,
      select: publicPdfProgramSelect,
    }),
    db.pdfProgram.count({ where }),
  ]);
  return {
    pdfPrograms,
    pageCount: Math.max(1, Math.ceil(totalPdfProgramCount / PUBLIC_PDF_PROGRAMS_PAGE_SIZE)),
  };
}

export type PublicPdfProgram = Awaited<ReturnType<typeof getPublishedPdfPrograms>>["pdfPrograms"][number];

export async function getPublishedPdfProgramBySlug(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag(PDF_PROGRAMS_CACHE_TAG);

  return db.pdfProgram.findFirst({
    where: { slug, isPublished: true },
    select: publicPdfProgramSelect,
  });
}

/** Slugs for the sitemap and static generation. */
export async function getPublishedPdfProgramSlugs() {
  "use cache";
  cacheLife("max");
  cacheTag(PDF_PROGRAMS_CACHE_TAG);

  return db.pdfProgram.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, updatedAt: true },
  });
}

export async function getPdfProgramsForAdmin(pageNumber: number) {
  const [pdfPrograms, totalPdfProgramCount] = await db.$transaction([
    db.pdfProgram.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      skip: (pageNumber - 1) * ADMIN_PDF_PROGRAMS_PAGE_SIZE,
      take: ADMIN_PDF_PROGRAMS_PAGE_SIZE,
      select: {
        id: true,
        title: true,
        isPublished: true,
        priceInPaise: true,
        priceInCents: true,
        fileStorageKey: true,
      },
    }),
    db.pdfProgram.count(),
  ]);
  return {
    pdfPrograms,
    totalPdfProgramCount,
    pageCount: Math.max(1, Math.ceil(totalPdfProgramCount / ADMIN_PDF_PROGRAMS_PAGE_SIZE)),
  };
}

export async function getPdfProgramForAdmin(pdfProgramId: string) {
  return db.pdfProgram.findUnique({
    where: { id: pdfProgramId },
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      priceInPaise: true,
      priceInCents: true,
      compareAtInPaise: true,
      compareAtInCents: true,
      coverImageUrl: true,
      coverImageFraming: true,
      fileStorageKey: true,
      fileSizeInBytes: true,
      isPublished: true,
    },
  });
}

/** What checkout needs: that the program is for sale (with its file), its name and price in paise. */
export async function getPurchasablePdfProgram(pdfProgramId: string) {
  return db.pdfProgram.findFirst({
    where: { id: pdfProgramId, isPublished: true, fileStorageKey: { not: null } },
    select: { id: true, slug: true, title: true, priceInPaise: true },
  });
}

export async function countPdfProgramPurchases(pdfProgramId: string) {
  return db.purchase.count({ where: { pdfProgramId } });
}

/** Only what a download needs: where the file is and what to call it. */
export async function getPdfProgramFileFields(pdfProgramId: string) {
  return db.pdfProgram.findUnique({
    where: { id: pdfProgramId },
    select: { id: true, slug: true, fileStorageKey: true },
  });
}

export async function hasPdfProgramWithSlug(slug: string, exceptPdfProgramId?: string) {
  const pdfProgram = await db.pdfProgram.findFirst({
    where: { slug, ...(exceptPdfProgramId ? { NOT: { id: exceptPdfProgramId } } : {}) },
    select: { id: true },
  });
  return Boolean(pdfProgram);
}

/** New programs go to the end of the list. */
export async function createPdfProgram(fields: PdfProgramFields) {
  const { _max } = await db.pdfProgram.aggregate({ _max: { sortOrder: true } });
  return db.pdfProgram.create({
    data: { ...fields, sortOrder: (_max.sortOrder ?? 0) + 1 },
    select: { id: true },
  });
}

export async function updatePdfProgram(pdfProgramId: string, fields: PdfProgramFields) {
  await db.pdfProgram.update({ where: { id: pdfProgramId }, data: fields });
}

export async function setPdfProgramPublished(pdfProgramId: string, isPublished: boolean) {
  await db.pdfProgram.update({ where: { id: pdfProgramId }, data: { isPublished } });
}

/** Swaps a program with its neighbour in the admin-chosen order. */
export async function movePdfProgram(pdfProgramId: string, direction: MoveDirection) {
  const pdfProgram = await db.pdfProgram.findUnique({
    where: { id: pdfProgramId },
    select: { id: true, sortOrder: true },
  });
  if (!pdfProgram) return;

  const neighbour = await db.pdfProgram.findFirst({
    where: {
      sortOrder: direction === "up" ? { lt: pdfProgram.sortOrder } : { gt: pdfProgram.sortOrder },
    },
    orderBy: { sortOrder: direction === "up" ? "desc" : "asc" },
    select: { id: true, sortOrder: true },
  });
  if (!neighbour) return;

  await db.$transaction([
    db.pdfProgram.update({ where: { id: pdfProgram.id }, data: { sortOrder: neighbour.sortOrder } }),
    db.pdfProgram.update({ where: { id: neighbour.id }, data: { sortOrder: pdfProgram.sortOrder } }),
  ]);
}

export async function deletePdfProgram(pdfProgramId: string) {
  await db.pdfProgram.delete({ where: { id: pdfProgramId } });
}
