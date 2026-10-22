import { Plus } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { FrequentQuestion } from "@/lib/content/home";

type FaqSectionProps = {
  questions: FrequentQuestion[];
};

/** Native <details> — opens and closes with no JavaScript. */
export function FaqSection({ questions }: FaqSectionProps) {
  return (
    <section id="faq" className="py-24 md:py-30">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <SectionHeading
          eyebrow="Questions"
          title={
            <>
              Before you <em className="italic">begin</em>
            </>
          }
        />

        <div className="divide-y divide-line border-y border-line">
          {questions.map((item) => (
            <details key={item.question} className="group py-2">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron [&::-webkit-details-marker]:hidden">
                {item.question}
                <Plus
                  size={20}
                  className="shrink-0 text-saffron-ink transition-transform group-open:rotate-45"
                  aria-hidden
                />
              </summary>
              <p className="pb-5 pr-10 leading-relaxed text-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
