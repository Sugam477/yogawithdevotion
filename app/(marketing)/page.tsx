import type { Metadata } from "next";
import { AboutSection } from "@/components/marketing/AboutSection";
import { ApproachSection } from "@/components/marketing/ApproachSection";
import { BookingSection } from "@/components/marketing/BookingSection";
import { ContactSection } from "@/components/marketing/ContactSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { HeroSection } from "@/components/marketing/HeroSection";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import { TestimonialsSection } from "@/components/marketing/TestimonialsSection";
import { WorkshopsSection } from "@/components/marketing/WorkshopsSection";
import { bookSessionLink, calUsername } from "@/lib/booking";
import {
  contactDetails,
  contactLink,
  frequentQuestions,
  heroAssurances,
  heroMedia,
  instructor,
  principles,
  services,
  testimonials,
  workshopFormats,
} from "@/lib/content/home";

export const metadata: Metadata = {
  title: { absolute: "YogaWithDevotion — Yoga, Pilates & sound healing" },
  description:
    "Yoga, Mat Pilates, breathwork and sound healing — classes, private sessions, workshops and retreats.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <HeroSection
        assurances={heroAssurances}
        bookSessionLink={bookSessionLink}
        media={heroMedia}
      />
      <ServicesSection services={services} enquiryLink={contactLink} />
      <AboutSection
        name={instructor.name}
        biography={instructor.biography}
        disciplines={instructor.disciplines}
      />
      <ApproachSection principles={principles} />
      <WorkshopsSection formats={workshopFormats} enquiryLink={contactLink} />
      <TestimonialsSection testimonials={testimonials} />
      {calUsername && <BookingSection calUsername={calUsername} />}
      <FaqSection questions={frequentQuestions} />
      <ContactSection contactDetails={contactDetails} />
    </>
  );
}
