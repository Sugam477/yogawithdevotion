import Image from "next/image";
import { Card } from "@/components/ui/Card";
import { CardRow, isCarouselRow, isPartialRow } from "@/components/ui/CardRow";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { TestimonialsContent } from "@/lib/validations/content";

type TestimonialsSectionProps = {
  content: TestimonialsContent;
};

type Testimonial = TestimonialsContent["items"][number];

/** Renders nothing until there is genuine feedback to show. */
export function TestimonialsSection({ content }: TestimonialsSectionProps) {
  const testimonials = content.items;
  if (testimonials.length === 0) return null;

  return (
    <section className="pb-20 md:pb-24">
      <Container>
        <SectionHeading
          eyebrow="Kind words"
          title={
            <>
              From my <em className="italic">students</em>
            </>
          }
          isCentered={isPartialRow(testimonials.length)}
          className={isCarouselRow(testimonials.length) ? "mb-8 sm:-mb-14" : undefined}
        />
        <CardRow
          label="Student testimonials"
          items={testimonials.map((testimonial, index) => ({
            key: `${testimonial.studentName}-${index}`,
            card: <TestimonialCard testimonial={testimonial} />,
          }))}
        />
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
