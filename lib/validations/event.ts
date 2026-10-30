import { z } from "zod";
import { EVENT_KINDS, parseLocalDateTime } from "@/lib/events";
import { parsePriceToMinorUnits } from "@/lib/money";
import { imageFramingSchema } from "@/lib/image-framing";
import { mediaSourceSchema } from "@/lib/validations/media-source";

/*
 * The event form. Times arrive as the teacher's local wall-clock time and leave
 * as UTC; prices arrive in rupees and dollars and leave as paise and cents.
 */

function localDateTime(fieldDescription: string) {
  return z.string().transform((localDateTimeInput, context) => {
    const date = parseLocalDateTime(localDateTimeInput);
    if (date === null) {
      context.addIssue({ code: "custom", message: `Choose the ${fieldDescription}.` });
      return z.NEVER;
    }
    return date;
  });
}

/** Empty means "don't show a price". */
function optionalPrice(currencyName: string) {
  return z.string().transform((priceInput, context) => {
    if (priceInput.trim() === "") return null;
    const amountInMinorUnits = parsePriceToMinorUnits(priceInput);
    if (amountInMinorUnits === null) {
      context.addIssue({
        code: "custom",
        message: `Enter the ${currencyName} price as a number, or leave it empty.`,
      });
      return z.NEVER;
    }
    return amountInMinorUnits;
  });
}

const optionalHttpsUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (url) => url === "" || z.url({ protocol: /^https$/ }).safeParse(url).success,
    "Use a full https:// link, or leave it empty.",
  );

/** Field names match the form inputs, so errors land next to the right field. */
export const eventFormSchema = z
  .object({
    kind: z.enum(EVENT_KINDS, "Choose what kind of event this is."),
    title: z.string().trim().min(1, "Enter a title.").max(120),
    description: z.string().trim().min(1, "Enter a short description.").max(1000),
    startsAt: localDateTime("start date and time"),
    endsAt: localDateTime("end date and time"),
    // An unchecked checkbox sends nothing, so absence means false.
    isOnline: z.literal("on").optional(),
    location: z.string().trim().min(1, "Enter the venue, or the platform if it's online.").max(160),
    priceInr: optionalPrice("rupee"),
    priceUsd: optionalPrice("dollar"),
    registrationUrl: optionalHttpsUrl,
    imageUrl: mediaSourceSchema,
    imageFraming: imageFramingSchema,
  })
  .superRefine((event, context) => {
    if (event.endsAt <= event.startsAt) {
      context.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "The end must be after the start.",
      });
    }
  })
  .transform((event) => ({
    kind: event.kind,
    title: event.title,
    description: event.description,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    isOnline: event.isOnline === "on",
    location: event.location,
    priceInPaise: event.priceInr,
    priceInCents: event.priceUsd,
    registrationUrl: event.registrationUrl === "" ? null : event.registrationUrl,
    imageUrl: event.imageUrl === "" ? null : event.imageUrl,
    imageFraming: event.imageFraming === "" ? null : event.imageFraming,
  }));

export type EventFields = z.output<typeof eventFormSchema>;

export const eventListViewSchema = z.enum(["upcoming", "past"]).catch("upcoming");
export type EventListView = z.infer<typeof eventListViewSchema>;
