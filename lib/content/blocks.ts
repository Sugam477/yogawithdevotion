import type { z } from "zod";
import {
  defaultAboutContent,
  defaultApproachContent,
  defaultContactContent,
  defaultFaqContent,
  defaultFreePracticeContent,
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
  defaultMatPilatesPageContent,
  defaultSoundHealingPageContent,
  defaultWorkshopsAndRetreatsPageContent,
  defaultYogaPageContent,
} from "@/lib/content/service-page-defaults";
import {
  aboutContentSchema,
  type AboutContent,
  type ApproachContent,
  type ContactContent,
  type FaqContent,
  type FreePracticeContent,
  type HeroContent,
  type LegalDocumentContent,
  type ServicePageContent,
  type ServicesContent,
  type StudioEssentialsContent,
  type TestimonialsContent,
  type TimetableContent,
  type WorkshopsContent,
  approachContentSchema,
  contactContentSchema,
  faqContentSchema,
  freePracticeContentSchema,
  heroContentSchema,
  legalDocumentContentSchema,
  servicePageContentSchema,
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
  "home.free-practice": FreePracticeContent;
  "home.timetable": TimetableContent;
  "home.workshops": WorkshopsContent;
  "home.testimonials": TestimonialsContent;
  "home.faq": FaqContent;
  "site.contact": ContactContent;
  "shop.essentials": StudioEssentialsContent;
  "legal.privacy": LegalDocumentContent;
  "legal.terms": LegalDocumentContent;
  "legal.refunds": LegalDocumentContent;
  "service.yoga": ServicePageContent;
  "service.mat-pilates": ServicePageContent;
  "service.sound-healing": ServicePageContent;
  "service.workshops-and-retreats": ServicePageContent;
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
  "home.free-practice": { schema: freePracticeContentSchema, defaultValue: defaultFreePracticeContent },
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
  "service.yoga": { schema: servicePageContentSchema, defaultValue: defaultYogaPageContent },
  "service.mat-pilates": { schema: servicePageContentSchema, defaultValue: defaultMatPilatesPageContent },
  "service.sound-healing": { schema: servicePageContentSchema, defaultValue: defaultSoundHealingPageContent },
  "service.workshops-and-retreats": {
    schema: servicePageContentSchema,
    defaultValue: defaultWorkshopsAndRetreatsPageContent,
  },
};

/** The definition for one key, typed to that key's value. */
export function getContentBlockDefinition<Key extends ContentBlockKey>(
  key: Key,
): ContentBlockDefinition<ContentBlockValue<Key>> {
  return contentBlockDefinitions[key];
}
