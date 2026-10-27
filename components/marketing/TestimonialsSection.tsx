import Image from "next/image";
import { Card } from "@/components/ui/Card";
import { Carousel } from "@/components/ui/Carousel";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { TestimonialsContent } from "@/lib/validations/content";

type TestimonialsSectionProps = {
  content: TestimonialsContent;
};

// Up to a full row shows as a grid; more than that becomes a carousel.
const MAXIMUM_TESTIMONIALS_IN_GRID = 3;

type Testimonial = TestimonialsContent["items"][number];

/** Renders nothing until there is genuine feedback to show. */
export function TestimonialsSection({ content }: TestimonialsSectionProps) {
  const testimonials = content.items;
  if (testimonials.length === 0) return null;

  const isCarousel = testimonials.length > MAXIMUM_TESTIMONIALS_IN_GRID;
  const testimonialItems = testimonials.map((testimonial, index) => (
    <li
      key={`${testimonial.studentName}-${index}`}
      className={
        isCarousel
          ? // A sliver of the next card shows on phones, hinting that the row swipes.
            "flex shrink-0 basis-[85%] snap-start sm:basis-[calc((100%-1.25rem)/2)] lg:basis-[calc((100%-2.5rem)/3)]"
          : "flex"
      }
    >
      <TestimonialCard testimonial={testimonial} />
    </li>
  ));

  return (
    <section className="pb-24 md:pb-30">
      <Container>
        <SectionHeading
          eyebrow="Kind words"
          title={
            <>
              From my <em className="italic">students</em>
            </>
          }
          className={isCarousel ? "mb-8 sm:-mb-14" : undefined}
        />
        {isCarousel ? (
          <Carousel label="Student testimonials">{testimonialItems}</Carousel>
        ) : (
          <ul className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{testimonialItems}</ul>
        )}
      </Container>
    </section>
  );
}

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <Card className="flex w-full flex-col p-8">
      {testimonial.screenshotSource && (
        // Screenshots vary in shape; contain keeps every word of the message visible.
        <div className="relative mb-6 aspect-[4/5] overflow-hidden rounded-lg bg-sand">
          <Image
            src={testimonial.screenshotSource}
            alt={testimonial.screenshotAlternativeText || `Message from ${testimonial.studentName}`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
            className="object-contain"
          />
        </div>
      )}
      {testimonial.quote && (
        <blockquote className="font-display text-2xl leading-snug text-ink">
          &ldquo;{testimonial.quote}&rdquo;
        </blockquote>
      )}
      <p className="mt-auto pt-6 text-sm font-semibold text-ink">{testimonial.studentName}</p>
      {testimonial.context && <p className="text-sm text-faint">{testimonial.context}</p>}
    </Card>
  );
}
