import { z } from "zod";
import { SERVICE_ICON_NAMES } from "@/lib/content/service-icons";
import { CLOCK_TIME_PATTERN, WEEKDAYS, endsBeforeMidnight } from "@/lib/timetable";
import { imageFramingSchema } from "@/lib/image-framing";
import { mediaSourceSchema } from "@/lib/validations/media-source";
import { getYoutubeVideoId } from "@/lib/youtube";

/*
 * The shape of every admin-editable content block. The same schema validates
 * what the admin saves and what the page reads back, so a malformed row can
 * never reach a component.
 *
 * In headlines, wrapping a word in *stars* sets it in italics.
 */

function requiredText(maximumLength: number) {
  return z.string().trim().min(1, "This can't be empty.").max(maximumLength);
}

function optionalText(maximumLength: number) {
  return z.string().trim().max(maximumLength);
}

const optionalHttpsUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (url) => url === "" || z.url({ protocol: /^https$/ }).safeParse(url).success,
    "Use a full https:// link.",
  );

const httpsUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine((url) => z.url({ protocol: /^https$/ }).safeParse(url).success, "Use a full https:// link.");

export const heroContentSchema = z.object({
  eyebrow: requiredText(80),
  headline: requiredText(90),
  description: requiredText(300),
  assurances: z.array(requiredText(50)).max(4),
  videoSource: mediaSourceSchema,
  // Optional lighter cut for phones; added later, so older saved rows default to "".
  mobileVideoSource: mediaSourceSchema.default(""),
  posterSource: mediaSourceSchema,
  posterAlternativeText: optionalText(200),
  // Which part of the video and still stays in view on narrow screens; added later, so defaults to centre.
  backgroundFraming: imageFramingSchema.default(""),
});

export const servicesContentSchema = z.object({
  items: z
    .array(
      z.object({
        // Also the in-page anchor (/#yoga) and the key of the card's service page
        // (lib/content/service-pages.ts), so it stays stable.
        slug: z
          .string()
          .trim()
          .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only."),
        title: requiredText(60),
        description: requiredText(240),
        iconName: z.enum(SERVICE_ICON_NAMES),
      }),
    )
    .min(1)
    .max(8)
    .superRefine((items, context) => {
      const seenSlugs = new Set<string>();
      items.forEach((item, index) => {
        if (seenSlugs.has(item.slug)) {
          context.addIssue({
            code: "custom",
            path: [index, "slug"],
            message: "Two services can't share a link name.",
          });
        }
        seenSlugs.add(item.slug);
      });
    }),
});

export const aboutContentSchema = z.object({
  headline: requiredText(90),
  biography: z.array(requiredText(1200)).min(1).max(6),
  disciplines: z.array(requiredText(50)).max(10),
  photoSource: mediaSourceSchema,
  photoAlternativeText: optionalText(200),
  photoFraming: imageFramingSchema.default(""),
});

export const approachContentSchema = z.object({
  quote: requiredText(200),
  principles: z
    .array(z.object({ title: requiredText(60), description: requiredText(240) }))
    .max(6),
});

export const workshopsContentSchema = z.object({
  headline: requiredText(90),
  description: requiredText(300),
  formats: z.array(requiredText(60)).max(8),
  // Optional background photo; added later, so older saved rows default to none.
  photoSource: mediaSourceSchema.default(""),
  photoAlternativeText: optionalText(200).default(""),
  photoFraming: imageFramingSchema.default(""),
});

export const timetableContentSchema = z.object({
  classes: z
    .array(
      z
        .object({
          title: requiredText(60),
          days: z.array(z.enum(WEEKDAYS)).min(1, "Pick at least one day.").max(WEEKDAYS.length),
          startTime: z.string().regex(CLOCK_TIME_PATTERN, "Choose a start time."),
          durationMinutes: z
            .number("Enter the length in minutes.")
            .int("Enter the length in whole minutes.")
            .min(15, "A class is at least 15 minutes.")
            .max(240, "A class is at most 240 minutes."),
          // e.g. "All levels", "Beginners".
          level: optionalText(40),
          isOnline: z.boolean(),
          location: optionalText(120),
        })
        .refine((weeklyClass) => endsBeforeMidnight(weeklyClass.startTime, weeklyClass.durationMinutes), {
          path: ["durationMinutes"],
          message: "The class must finish by midnight.",
        }),
    )
    .max(30),
});

/** Optional YouTube link: empty, or a link to one video. */
const optionalYoutubeUrlSchema = z
  .string()
  .trim()
  .max(300)
  .refine((url) => url === "" || getYoutubeVideoId(url) !== null, "Paste the link to a YouTube video or Short, or leave it empty.");

export const testimonialsContentSchema = z.object({
  // A real rating from a public review site, typed in by the admin. All
  // optional — the line only shows once the rating is filled in.
  ratingSummary: z
    .object({
      averageRating: z
        .string()
        .trim()
        .refine((rating) => rating === "" || /^[1-5](\.\d)?$/.test(rating), "A number from 1 to 5, e.g. 4.9."),
      reviewCount: z.string().trim().refine((count) => count === "" || /^\d{1,6}$/.test(count), "Whole number only."),
      sourceName: optionalText(40),
      reviewsUrl: optionalHttpsUrlSchema,
    })
    .default({ averageRating: "", reviewCount: "", sourceName: "", reviewsUrl: "" }),
  items: z
    .array(
      z
        .object({
          quote: optionalText(600),
          studentName: requiredText(80),
          context: optionalText(80),
          // Defaults keep testimonials saved before screenshots existed valid.
          screenshotSource: mediaSourceSchema.default(""),
          screenshotAlternativeText: optionalText(300).default(""),
          // A student speaking on video; plays in a pop-up on the page.
          videoUrl: optionalYoutubeUrlSchema.default(""),
          // 0 shows no stars: only add stars the student actually gave.
          rating: z.number().int().min(0).max(5).default(0),
        })
        .refine(
          (testimonial) =>
            testimonial.quote !== "" || testimonial.screenshotSource !== "" || testimonial.videoUrl !== "",
          { path: ["quote"], message: "Add what they said, a screenshot or a video." },
        ),
    )
    .max(24),
});

/** Free YouTube practices on the home page. The thumbnail comes from YouTube, so only the link is stored. */
export const freePracticeContentSchema = z.object({
  headline: requiredText(90),
  description: optionalText(300),
  videos: z
    .array(
      z.object({
        youtubeUrl: z
          .string()
          .trim()
          .max(300)
          .refine((url) => getYoutubeVideoId(url) !== null, "Paste the link to a YouTube video."),
        title: requiredText(90),
        description: optionalText(240),
      }),
    )
    .max(12),
});

export const studioEssentialsContentSchema = z.object({
  introduction: requiredText(300),
  // Shown above the products, before any link: affiliate disclosure must come first.
  disclosure: requiredText(400),
  items: z
    .array(
      z.object({
        title: requiredText(80),
        description: requiredText(240),
        // e.g. "Mats", "Props", "Sound healing". Products are grouped by it.
        category: optionalText(40),
        // e.g. "Amazon"; the button reads "View on Amazon".
        retailerName: optionalText(40),
        affiliateUrl: httpsUrlSchema,
        imageSource: mediaSourceSchema,
        imageAlternativeText: optionalText(200),
        imageFraming: imageFramingSchema.default(""),
      }),
    )
    .max(48),
});

/** A legal page: headed sections, each one or more paragraphs separated by blank lines. */
export const legalDocumentContentSchema = z.object({
  // Free text such as "27 October 2026", shown under the title.
  lastUpdated: optionalText(40),
  sections: z
    .array(z.object({ heading: requiredText(120), body: requiredText(4000) }))
    .min(1, "Add at least one section.")
    .max(30),
});

const faqItemSchema = z.object({ question: requiredText(160), answer: requiredText(1000) });

export const faqContentSchema = z.object({
  items: z.array(faqItemSchema).max(20),
});

/** A service page (/yoga, /sound-healing, …): search snippet, introduction, lists and questions. */
export const servicePageContentSchema = z.object({
  // What Google shows: the blue link (about 60 characters) and the grey text (about 155).
  seoTitle: requiredText(70),
  metaDescription: requiredText(170),
  headline: requiredText(90),
  // Paragraphs separated by blank lines.
  introduction: requiredText(3000),
  sections: z
    .array(
      z.object({
        heading: requiredText(80),
        points: z.array(requiredText(300)).min(1, "Add at least one point.").max(10),
      }),
    )
    .max(6),
  // A short line under the lists, e.g. "not a substitute for medical treatment".
  note: optionalText(300),
  questions: z.array(faqItemSchema).max(10),
});

export const contactContentSchema = z.object({
  // Digits only, with country code — the format wa.me expects (91XXXXXXXXXX).
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^(\d{8,15})?$/, "Digits only, with the country code, e.g. 919812345678."),
  email: z.union([z.literal(""), z.email("Enter a valid email address.").trim()]),
  instagramUrl: optionalHttpsUrlSchema,
  youtubeUrl: optionalHttpsUrlSchema,
  // Defaults keep contact details saved before Facebook existed valid.
  facebookUrl: optionalHttpsUrlSchema.default(""),
  // Free text such as "12K+", shown on the social cards. Empty shows nothing.
  instagramFollowersLabel: optionalText(20).default(""),
  youtubeSubscribersLabel: optionalText(20).default(""),
  facebookFollowersLabel: optionalText(20).default(""),
  location: optionalText(120),
});

export type HeroContent = z.infer<typeof heroContentSchema>;
export type ServicesContent = z.infer<typeof servicesContentSchema>;
export type Service = ServicesContent["items"][number];
export type AboutContent = z.infer<typeof aboutContentSchema>;
export type ApproachContent = z.infer<typeof approachContentSchema>;
export type WorkshopsContent = z.infer<typeof workshopsContentSchema>;
export type TimetableContent = z.infer<typeof timetableContentSchema>;
export type WeeklyClass = TimetableContent["classes"][number];
export type TestimonialsContent = z.infer<typeof testimonialsContentSchema>;
export type FreePracticeContent = z.infer<typeof freePracticeContentSchema>;
export type FreePracticeVideo = FreePracticeContent["videos"][number];
export type StudioEssentialsContent = z.infer<typeof studioEssentialsContentSchema>;
export type StudioEssential = StudioEssentialsContent["items"][number];
export type LegalDocumentContent = z.infer<typeof legalDocumentContentSchema>;
export type FaqContent = z.infer<typeof faqContentSchema>;
export type FaqItem = FaqContent["items"][number];
export type ServicePageContent = z.infer<typeof servicePageContentSchema>;
export type ContactContent = z.infer<typeof contactContentSchema>;
