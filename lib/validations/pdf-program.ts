import { z } from "zod";
import { courseSlugSchema, optionalPrice, requiredPrice } from "@/lib/validations/course";
import { imageFramingSchema } from "@/lib/image-framing";
import { mediaSourceSchema } from "@/lib/validations/media-source";

/*
 * The PDF program form and its file upload. Prices are typed in rupees and
 * dollars and leave here as whole paise and cents (CLAUDE.md rule 6).
 */

const BYTES_PER_MEGABYTE = 1024 * 1024;
export const MAXIMUM_PDF_SIZE_IN_BYTES = 100 * BYTES_PER_MEGABYTE;
export const PDF_STORAGE_FOLDER = "pdf-programs";

/** Only keys this app generated: "pdf-programs/<uuid>.pdf". */
const pdfStorageKeyPattern = new RegExp(
  `^${PDF_STORAGE_FOLDER}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.pdf$`,
);

export const pdfUploadRequestSchema = z.object({
  contentType: z.literal("application/pdf", "Only PDF files can be uploaded here."),
  sizeInBytes: z
    .number()
    .int()
    .positive()
    .max(MAXIMUM_PDF_SIZE_IN_BYTES, `That file is too large. The limit is ${MAXIMUM_PDF_SIZE_IN_BYTES / BYTES_PER_MEGABYTE} MB.`),
});

/** Field names match the form inputs, so errors land next to the right field. */
export const pdfProgramFormSchema = z
  .object({
    title: z.string().trim().min(1, "Enter a title.").max(120),
    slug: courseSlugSchema,
    description: z.string().trim().min(1, "Enter a description.").max(5000),
    priceInr: requiredPrice("rupee"),
    priceUsd: requiredPrice("dollar"),
    compareAtInr: optionalPrice("rupee"),
    compareAtUsd: optionalPrice("dollar"),
    coverImageUrl: mediaSourceSchema,
    coverImageFraming: imageFramingSchema,
    fileStorageKey: z
      .string()
      .refine((key) => key === "" || pdfStorageKeyPattern.test(key), "Upload the PDF again."),
  })
  .superRefine((program, context) => {
    if (program.compareAtInr !== null && program.compareAtInr <= program.priceInr) {
      context.addIssue({
        code: "custom",
        path: ["compareAtInr"],
        message: "The original price must be higher than the price.",
      });
    }
    if (program.compareAtUsd !== null && program.compareAtUsd <= program.priceUsd) {
      context.addIssue({
        code: "custom",
        path: ["compareAtUsd"],
        message: "The original price must be higher than the price.",
      });
    }
  })
  .transform((program) => ({
    title: program.title,
    slug: program.slug,
    description: program.description,
    priceInPaise: program.priceInr,
    priceInCents: program.priceUsd,
    compareAtInPaise: program.compareAtInr,
    compareAtInCents: program.compareAtUsd,
    coverImageUrl: program.coverImageUrl === "" ? null : program.coverImageUrl,
    coverImageFraming: program.coverImageFraming === "" ? null : program.coverImageFraming,
    fileStorageKey: program.fileStorageKey === "" ? null : program.fileStorageKey,
  }));

export type PdfProgramFormFields = z.output<typeof pdfProgramFormSchema>;
/** What is stored: the form fields plus the size read back from storage. */
export type PdfProgramFields = PdfProgramFormFields & { fileSizeInBytes: number | null };
