import { z } from "zod";
import { LIST_PAGE_SEGMENT } from "@/lib/list-pages";
import { parsePriceToMinorUnits } from "@/lib/money";
import { imageFramingSchema } from "@/lib/image-framing";
import { mediaSourceSchema } from "@/lib/validations/media-source";

/*
 * Course and lesson forms. Prices are typed in rupees and dollars and leave
 * here as whole paise and cents (CLAUDE.md rule 6).
 */

const MAXIMUM_LESSON_MINUTES = 600;

export function requiredPrice(currencyName: string) {
  return z.string().transform((priceInput, context) => {
    const amountInMinorUnits = parsePriceToMinorUnits(priceInput);
    if (amountInMinorUnits === null) {
      context.addIssue({
        code: "custom",
        message: `Enter the ${currencyName} price as a number, e.g. 1499 or 1499.50.`,
      });
      return z.NEVER;
    }
    return amountInMinorUnits;
  });
}

/** Empty means "no compare-at price"; anything else must be a valid amount. */
export function optionalPrice(currencyName: string) {
  return z.string().transform((priceInput, context) => {
    if (priceInput.trim() === "") return null;
    const amountInMinorUnits = parsePriceToMinorUnits(priceInput);
    if (amountInMinorUnits === null) {
      context.addIssue({
        code: "custom",
        message: `Enter the original ${currencyName} price as a number, or leave it empty.`,
      });
      return z.NEVER;
    }
    return amountInMinorUnits;
  });
}

export const courseSlugSchema = z
  .string()
  .trim()
  .min(1, "Enter a web address name.")
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only, e.g. morning-mobility.")
  // /courses/page/2 and the like are list pages, so no item may live at /courses/page.
  .refine((slug) => slug !== LIST_PAGE_SEGMENT, `“${LIST_PAGE_SEGMENT}” is taken by the list pages. Choose another name.`);

/** Field names match the form inputs, so errors land next to the right field. */
export const courseFormSchema = z
  .object({
    title: z.string().trim().min(1, "Enter a title.").max(120),
    slug: courseSlugSchema,
    description: z.string().trim().min(1, "Enter a description.").max(5000),
    priceInr: requiredPrice("rupee"),
    priceUsd: requiredPrice("dollar"),
    compareAtInr: optionalPrice("rupee"),
    compareAtUsd: optionalPrice("dollar"),
    thumbnailUrl: mediaSourceSchema,
    thumbnailFraming: imageFramingSchema,
  })
  .superRefine((course, context) => {
    if (course.compareAtInr !== null && course.compareAtInr <= course.priceInr) {
      context.addIssue({
        code: "custom",
        path: ["compareAtInr"],
        message: "The original price must be higher than the price.",
      });
    }
    if (course.compareAtUsd !== null && course.compareAtUsd <= course.priceUsd) {
      context.addIssue({
        code: "custom",
        path: ["compareAtUsd"],
        message: "The original price must be higher than the price.",
      });
    }
  })
  .transform((course) => ({
    title: course.title,
    slug: course.slug,
    description: course.description,
    priceInPaise: course.priceInr,
    priceInCents: course.priceUsd,
    compareAtInPaise: course.compareAtInr,
    compareAtInCents: course.compareAtUsd,
    thumbnailUrl: course.thumbnailUrl === "" ? null : course.thumbnailUrl,
    thumbnailFraming: course.thumbnailFraming === "" ? null : course.thumbnailFraming,
  }));

export type CourseFormInput = z.input<typeof courseFormSchema>;
export type CourseFields = z.output<typeof courseFormSchema>;

export const lessonFormSchema = z
  .object({
    title: z.string().trim().min(1, "Enter a title.").max(160),
    description: z.string().trim().max(2000),
    durationMinutes: z.coerce
      .number({ message: "Enter the length in whole minutes." })
      .int("Enter the length in whole minutes.")
      .min(0)
      .max(MAXIMUM_LESSON_MINUTES, `A lesson can be at most ${MAXIMUM_LESSON_MINUTES} minutes.`),
    // An unchecked checkbox sends nothing, so absence means false.
    isPreview: z.literal("on").optional(),
  })
  .transform((lesson) => ({
    title: lesson.title,
    description: lesson.description === "" ? null : lesson.description,
    durationSeconds: lesson.durationMinutes * 60,
    isPreview: lesson.isPreview === "on",
  }));

export type LessonFields = z.output<typeof lessonFormSchema>;

export const recordIdSchema = z.cuid();
export const moveDirectionSchema = z.enum(["up", "down"]);
export type MoveDirection = z.infer<typeof moveDirectionSchema>;
