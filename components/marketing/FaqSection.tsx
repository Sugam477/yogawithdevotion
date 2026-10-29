import { FaqList } from "@/components/marketing/FaqList";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { FaqContent } from "@/lib/validations/content";

type FaqSectionProps = {
  content: FaqContent;
};

/** The home page questions. Hidden when there are none. */
export function FaqSection({ content }: FaqSectionProps) {
  if (content.items.length === 0) return null;

  return (
    <section id="faq" className="py-20 md:py-24">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <SectionHeading
          eyebrow="Questions"
          title={
            <>
              Before you <em className="italic">begin</em>
            </>
          }
        />

        <FaqList questions={content.items} />
      </Container>
    </section>
  );
}
