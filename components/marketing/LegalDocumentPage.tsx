import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { splitIntoParagraphs } from "@/lib/text";
import type { LegalDocumentContent } from "@/lib/validations/content";

type LegalDocumentPageProps = {
  title: string;
  content: LegalDocumentContent;
};

/** A legal page: readable line length, a heading per section, paragraphs as the admin wrote them. */
export function LegalDocumentPage({ title, content }: LegalDocumentPageProps) {
  return (
    <article className="py-16 md:py-24">
      <Container className="max-w-3xl">
        <Eyebrow className="mb-4">Legal</Eyebrow>
        <h1 className="font-display text-4xl leading-[1.05] text-ink md:text-5xl">{title}</h1>
        {content.lastUpdated && <p className="mt-4 text-sm text-faint">Last updated: {content.lastUpdated}</p>}

        <div className="mt-12 space-y-10">
          {content.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-semibold text-ink">{section.heading}</h2>
              <div className="mt-3 space-y-4 leading-relaxed text-muted">
                {splitIntoParagraphs(section.body).map((paragraph) => (
                  <p key={paragraph} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </Container>
    </article>
  );
}
