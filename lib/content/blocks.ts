import type { z } from "zod";
import {
  defaultAboutContent,
  defaultApproachContent,
  defaultContactContent,
  defaultFaqContent,
  defaultHeroContent,
  defaultPrivacyPolicyContent,
  defaultRefundPolicyContent,
  defaultServicesContent,
  defaultStudioEssentialsContent,
  defaultTermsContent,
  defaultTestimonialsContent,
  defaultTimetableContent,
  defaultWorkshopsContent,
} from "@/lib/content/defaults";
import {
  aboutContentSchema,
  type AboutContent,
  type ApproachContent,
  type ContactContent,
  type FaqContent,
  type HeroContent,
  type LegalDocumentContent,
  type ServicesContent,
  type StudioEssentialsContent,
  type TestimonialsContent,
  type TimetableContent,
  type WorkshopsContent,
  approachContentSchema,
  contactContentSchema,
  faqContentSchema,
  heroContentSchema,
  legalDocumentContentSchema,
  servicesContentSchema,
  studioEssentialsContentSchema,
  testimonialsContentSchema,
  timetableContentSchema,
  workshopsContentSchema,
} from "@/lib/validations/content";

type ContentBlockValues = {
  "home.hero": HeroContent;
  "home.services": ServicesContent;
  "home.about": AboutContent;
  "home.approach": ApproachContent;
  "home.timetable": TimetableContent;
  "home.workshops": WorkshopsContent;
  "home.testimonials": TestimonialsContent;
  "home.faq": FaqContent;
  "site.contact": ContactContent;
  "shop.essentials": StudioEssentialsContent;
  "legal.privacy": LegalDocumentContent;
  "legal.terms": LegalDocumentContent;
  "legal.refunds": LegalDocumentContent;
};

export type ContentBlockKey = keyof ContentBlockValues;
export type ContentBlockValue<Key extends ContentBlockKey> = ContentBlockValues[Key];

type ContentBlockDefinition<Value> = {
  schema: z.ZodType<Value>;
  defaultValue: Value;
};

/**
 * Every admin-editable block: its database key, its schema and what it shows
 * before the admin first saves it. Adding a block means adding it here and to
 * ContentBlockValues above.
 */
export const contentBlockDefinitions: {
  [Key in ContentBlockKey]: ContentBlockDefinition<ContentBlockValues[Key]>;
} = {
  "home.hero": { schema: heroContentSchema, defaultValue: defaultHeroContent },
  "home.services": { schema: servicesContentSchema, defaultValue: defaultServicesContent },
  "home.about": { schema: aboutContentSchema, defaultValue: defaultAboutContent },
  "home.approach": { schema: approachContentSchema, defaultValue: defaultApproachContent },
  "home.timetable": { schema: timetableContentSchema, defaultValue: defaultTimetableContent },
  "home.workshops": { schema: workshopsContentSchema, defaultValue: defaultWorkshopsContent },
  "home.testimonials": {
    schema: testimonialsContentSchema,
    defaultValue: defaultTestimonialsContent,
  },
  "home.faq": { schema: faqContentSchema, defaultValue: defaultFaqContent },
  "site.contact": { schema: contactContentSchema, defaultValue: defaultContactContent },
  "shop.essentials": {
    schema: studioEssentialsContentSchema,
    defaultValue: defaultStudioEssentialsContent,
  },
  "legal.privacy": { schema: legalDocumentContentSchema, defaultValue: defaultPrivacyPolicyContent },
  "legal.terms": { schema: legalDocumentContentSchema, defaultValue: defaultTermsContent },
  "legal.refunds": { schema: legalDocumentContentSchema, defaultValue: defaultRefundPolicyContent },
};

/** The definition for one key, typed to that key's value. */
export function getContentBlockDefinition<Key extends ContentBlockKey>(
  key: Key,
): ContentBlockDefinition<ContentBlockValue<Key>> {
  return contentBlockDefinitions[key];
}
