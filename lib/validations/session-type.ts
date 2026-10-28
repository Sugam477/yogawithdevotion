import { z } from "zod";
import { courseSlugSchema, requiredPrice } from "@/lib/validations/course";

/*
 * The paid session form. Prices are typed in rupees and dollars and leave here
 * as whole paise and cents (CLAUDE.md rule 6).
 */

const MINIMUM_SESSION_MINUTES = 5;
const MAXIMUM_SESSION_MINUTES = 480;

/** Field names match the form inputs, so errors land next to the right field. */
export const sessionTypeFormSchema = z
  .object({
    title: z.string().trim().min(1, "Enter a title.").max(120),
    slug: courseSlugSchema,
    description: z.string().trim().min(1, "Enter a description.").max(1000),
    durationMinutes: z.coerce
      .number({ message: "Enter the length in whole minutes." })
      .int("Enter the length in whole minutes.")
      .min(MINIMUM_SESSION_MINUTES, `A session is at least ${MINIMUM_SESSION_MINUTES} minutes.`)
      .max(MAXIMUM_SESSION_MINUTES, `A session can be at most ${MAXIMUM_SESSION_MINUTES} minutes.`),
    priceInr: requiredPrice("rupee"),
    priceUsd: requiredPrice("dollar"),
    // Cal.com event type slugs follow the same rules as ours: lowercase words and hyphens.
    calEventSlug: courseSlugSchema,
  })
  .superRefine((sessionType, context) => {
    if (sessionType.priceInr === 0) {
      context.addIssue({ code: "custom", path: ["priceInr"], message: "A paid session needs a price above ₹0." });
    }
  })
  .transform((sessionType) => ({
    title: sessionType.title,
    slug: sessionType.slug,
    description: sessionType.description,
    durationMinutes: sessionType.durationMinutes,
    priceInPaise: sessionType.priceInr,
    priceInCents: sessionType.priceUsd,
    calEventSlug: sessionType.calEventSlug,
  }));

export type SessionTypeFields = z.output<typeof sessionTypeFormSchema>;
