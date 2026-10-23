import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { TestimonialsContent } from "@/lib/validations/content";

type TestimonialsSectionProps = {
  content: TestimonialsContent;
};

/** Renders nothing until there is genuine feedback to show. */
export function TestimonialsSection({ content }: TestimonialsSectionProps) {
  const testimonials = content.items;
  if (testimonials.length === 0) return null;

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
        />
        <ul className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <li key={testimonial.quote}>
              <Card className="flex h-full flex-col p-8">
                <blockquote className="flex-1 font-display text-2xl leading-snug text-ink">
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>
                <p className="mt-6 text-sm font-semibold text-ink">
                  {testimonial.studentName}
                </p>
                {testimonial.context && (
                  <p className="text-sm text-faint">{testimonial.context}</p>
                )}
              </Card>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
