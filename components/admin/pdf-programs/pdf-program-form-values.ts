import type { PdfProgramFormValues } from "@/components/admin/pdf-programs/PdfProgramForm";
import { formatMinorUnitsForInput } from "@/lib/money";

type StoredPdfProgram = {
  title: string;
  slug: string;
  description: string;
  priceInPaise: number;
  priceInCents: number;
  compareAtInPaise: number | null;
  compareAtInCents: number | null;
  coverImageUrl: string | null;
  coverImageFraming: string | null;
  fileStorageKey: string | null;
};

export const emptyPdfProgramFormValues: PdfProgramFormValues = {
  title: "",
  slug: "",
  description: "",
  priceInr: "",
  priceUsd: "",
  compareAtInr: "",
  compareAtUsd: "",
  coverImageUrl: "",
  coverImageFraming: "",
  fileStorageKey: "",
};

/** Stored paise and cents back into the "499.50" the admin edits. */
export function toPdfProgramFormValues(pdfProgram: StoredPdfProgram): PdfProgramFormValues {
  return {
    title: pdfProgram.title,
    slug: pdfProgram.slug,
    description: pdfProgram.description,
    priceInr: formatMinorUnitsForInput(pdfProgram.priceInPaise),
    priceUsd: formatMinorUnitsForInput(pdfProgram.priceInCents),
    compareAtInr:
      pdfProgram.compareAtInPaise === null ? "" : formatMinorUnitsForInput(pdfProgram.compareAtInPaise),
    compareAtUsd:
      pdfProgram.compareAtInCents === null ? "" : formatMinorUnitsForInput(pdfProgram.compareAtInCents),
    coverImageUrl: pdfProgram.coverImageUrl ?? "",
    coverImageFraming: pdfProgram.coverImageFraming ?? "",
    fileStorageKey: pdfProgram.fileStorageKey ?? "",
  };
}
