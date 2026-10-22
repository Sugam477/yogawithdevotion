import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import type { Principle } from "@/lib/content/home";

type ApproachSectionProps = {
  principles: Principle[];
};

export function ApproachSection({ principles }: ApproachSectionProps) {
  return (
    <section id="approach" className="bg-sand py-24 md:py-30">
      <Container>
        <Eyebrow className="mb-8 text-center">Our approach</Eyebrow>
        <blockquote className="mx-auto max-w-4xl text-center font-display text-4xl leading-[1.1] text-ink md:text-6xl">
          The mat is not a stage. It is a place to come home to{" "}
          <em className="italic text-saffron-ink">yourself</em>.
        </blockquote>

        <ul className="mt-20 grid gap-10 border-t border-line pt-12 md:grid-cols-3 md:gap-12">
          {principles.map((principle) => (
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
