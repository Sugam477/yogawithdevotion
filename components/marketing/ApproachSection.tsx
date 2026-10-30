import { Container } from "@/components/ui/Container";
import { EmphasisText } from "@/components/ui/EmphasisText";
import { Eyebrow } from "@/components/ui/Eyebrow";
import type { ApproachContent } from "@/lib/validations/content";

type ApproachSectionProps = {
  content: ApproachContent;
};

export function ApproachSection({ content }: ApproachSectionProps) {
  return (
    <section id="approach" className="bg-sand py-20 md:py-24">
      <Container>
        {/* The quote is the visual headline, so the section's heading is for screen readers;
            it keeps the principles' h3s in order on pages where this follows an h1. */}
        <h2 className="sr-only">Our approach</h2>
        <Eyebrow aria-hidden className="mb-8 text-center">Our approach</Eyebrow>
        <blockquote className="mx-auto max-w-4xl text-center font-display text-4xl leading-[1.1] text-ink md:text-6xl">
          <EmphasisText text={content.quote} emphasisClassName="text-saffron-ink" />
        </blockquote>

        <ul className="mt-20 grid gap-10 border-t border-line pt-12 md:grid-cols-3 md:gap-12">
          {content.principles.map((principle) => (
            <li key={principle.title}>
              <h3 className="text-lg font-semibold text-ink">{principle.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">
                {principle.description}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
