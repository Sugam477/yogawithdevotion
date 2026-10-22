import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Step } from "@/lib/content/home";

type StepsSectionProps = {
  steps: Step[];
};

export function StepsSection({ steps }: StepsSectionProps) {
  return (
    <section id="how-it-begins" className="py-24 md:py-30">
      <Container className="grid gap-14 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <SectionHeading
          eyebrow="How it begins"
          title={
            <>
              Three quiet <em className="italic">steps</em>
            </>
          }
          description="No equipment beyond a mat. No experience required. Just a little time, and the willingness to show up."
          className="lg:sticky lg:top-28 lg:self-start"
        />

        <ol className="divide-y divide-line border-y border-line">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-6 py-9 md:gap-10">
              <span className="font-display text-5xl leading-none text-saffron-ink md:text-6xl">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-md leading-relaxed text-muted">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
