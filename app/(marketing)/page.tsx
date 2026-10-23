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
import { contactLink } from "@/lib/content/navigation";
import { getContentBlock } from "@/lib/queries/content-blocks";

export const metadata: Metadata = {
  title: { absolute: "YogaWithDevotion — Yoga, Pilates & sound healing" },
  description:
    "Yoga, Mat Pilates, breathwork and sound healing — classes, private sessions, workshops and retreats.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  // Each block is cached until the admin saves it, so this page stays static.
  const [hero, services, about, approach, workshops, testimonials, faq, contact] =
    await Promise.all([
      getContentBlock("home.hero"),
      getContentBlock("home.services"),
      getContentBlock("home.about"),
      getContentBlock("home.approach"),
      getContentBlock("home.workshops"),
      getContentBlock("home.testimonials"),
      getContentBlock("home.faq"),
      getContentBlock("site.contact"),
    ]);

  return (
    <>
      <HeroSection content={hero} bookSessionLink={bookSessionLink} />
      <ServicesSection services={services.items} enquiryLink={contactLink} />
      <AboutSection content={about} />
      <ApproachSection content={approach} />
      <WorkshopsSection content={workshops} enquiryLink={contactLink} />
      <TestimonialsSection content={testimonials} />
      {calUsername && <BookingSection calUsername={calUsername} />}
      <FaqSection content={faq} />
      <ContactSection content={contact} />
    </>
  );
}
