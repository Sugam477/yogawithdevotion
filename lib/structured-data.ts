import { env } from "@/lib/env";
import { formatIsoDuration } from "@/lib/duration";
import type { PublicCourse } from "@/lib/queries/courses";
import type { UpcomingEvent } from "@/lib/queries/events";
import type { PublicBlogPost } from "@/lib/queries/blog-posts";
import type { PublicPdfProgram } from "@/lib/queries/pdf-programs";
import { SITE_NAME } from "@/lib/site-metadata";
import type { ContactContent, FaqItem } from "@/lib/validations/content";

/*
 * schema.org JSON-LD, so search engines can show events and courses as rich
 * results. Server-only (reads env).
 */

function toAbsoluteUrl(pathOrUrl: string): string {
  return new URL(pathOrUrl, env.NEXT_PUBLIC_SITE_URL).toString();
}

function getEventOffers(event: UpcomingEvent, fallbackUrl: string) {
  const url = event.registrationUrl ?? fallbackUrl;
  const offers = [];
  if (event.priceInPaise !== null) {
    offers.push({ "@type": "Offer", price: (event.priceInPaise / 100).toFixed(2), priceCurrency: "INR", url });
  }
  if (event.priceInCents !== null) {
    offers.push({ "@type": "Offer", price: (event.priceInCents / 100).toFixed(2), priceCurrency: "USD", url });
  }
  return offers;
}

/** One Event per upcoming event. `fallbackRegistrationPath` is where "Register" goes without a link. */
export function getEventsStructuredData(events: UpcomingEvent[], fallbackRegistrationPath: string) {
  const fallbackUrl = toAbsoluteUrl(fallbackRegistrationPath);

  return events.map((event) => {
    const offers = getEventOffers(event, fallbackUrl);
    return {
      "@context": "https://schema.org",
      "@type": "Event",
      name: event.title,
      description: event.description,
      startDate: event.startsAt.toISOString(),
      endDate: event.endsAt.toISOString(),
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: event.isOnline
        ? "https://schema.org/OnlineEventAttendanceMode"
        : "https://schema.org/OfflineEventAttendanceMode",
      location: event.isOnline
        ? { "@type": "VirtualLocation", url: event.registrationUrl ?? fallbackUrl }
        : { "@type": "Place", name: event.location, address: event.location },
      ...(event.imageUrl ? { image: [toAbsoluteUrl(event.imageUrl)] } : {}),
      ...(offers.length > 0 ? { offers } : {}),
    };
  });
}

/** The business behind the site, so search engines can link its profiles and contact details. */
export function getOrganizationStructuredData(contact: ContactContent) {
  const profileUrls = [contact.instagramUrl, contact.youtubeUrl, contact.facebookUrl].filter((url) => url !== "");
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: toAbsoluteUrl("/"),
    ...(contact.email ? { email: contact.email } : {}),
    ...(contact.whatsappNumber ? { telephone: `+${contact.whatsappNumber}` } : {}),
    ...(profileUrls.length > 0 ? { sameAs: profileUrls } : {}),
  };
}

/** Questions and answers, so search results can show them under the link. */
export function getFaqStructuredData(questions: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** One service (yoga classes, sound healing…) offered by the site. */
export function getServiceStructuredData(service: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    url: toAbsoluteUrl(service.path),
    areaServed: "Worldwide",
    provider: { "@type": "Organization", name: SITE_NAME, url: toAbsoluteUrl("/") },
  };
}

/** A video course, in the shape Google's course rich results expect. */
export function getCourseStructuredData(course: PublicCourse, totalDurationSeconds: number) {
  const url = toAbsoluteUrl(`/courses/${course.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.description,
    url,
    provider: { "@type": "Organization", name: SITE_NAME, url: toAbsoluteUrl("/") },
    ...(course.thumbnailUrl ? { image: [toAbsoluteUrl(course.thumbnailUrl)] } : {}),
    offers: [
      { "@type": "Offer", category: "Paid", price: (course.priceInPaise / 100).toFixed(2), priceCurrency: "INR", url },
      { "@type": "Offer", category: "Paid", price: (course.priceInCents / 100).toFixed(2), priceCurrency: "USD", url },
    ],
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      ...(totalDurationSeconds > 0 ? { courseWorkload: formatIsoDuration(totalDurationSeconds) } : {}),
    },
  };
}

/** A PDF program as a Product with one offer per currency. */
export function getPdfProgramStructuredData(pdfProgram: PublicPdfProgram) {
  const url = toAbsoluteUrl(`/pdf-programs/${pdfProgram.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: pdfProgram.title,
    description: pdfProgram.description,
    url,
    ...(pdfProgram.coverImageUrl ? { image: [toAbsoluteUrl(pdfProgram.coverImageUrl)] } : {}),
    offers: [
      { "@type": "Offer", price: (pdfProgram.priceInPaise / 100).toFixed(2), priceCurrency: "INR", url },
      { "@type": "Offer", price: (pdfProgram.priceInCents / 100).toFixed(2), priceCurrency: "USD", url },
    ].map((offer) => ({ ...offer, availability: "https://schema.org/InStock" })),
  };
}

/** A blog article, so Google can show its date, image and publisher. */
export function getBlogPostStructuredData(blogPost: PublicBlogPost) {
  const url = toAbsoluteUrl(`/blog/${blogPost.slug}`);
  const publisher = { "@type": "Organization", name: SITE_NAME, url: toAbsoluteUrl("/") };
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blogPost.title,
    description: blogPost.excerpt,
    url,
    mainEntityOfPage: url,
    ...(blogPost.publishedAt ? { datePublished: blogPost.publishedAt.toISOString() } : {}),
    dateModified: blogPost.updatedAt.toISOString(),
    ...(blogPost.coverImageUrl ? { image: [toAbsoluteUrl(blogPost.coverImageUrl)] } : {}),
    author: publisher,
    publisher,
  };
}

/** For a <script type="application/ld+json">: escapes "<" so content can't close the tag. */
export function serializeStructuredData(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
