import { Check } from "lucide-react";
import { FaqList } from "@/components/marketing/FaqList";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmphasisText } from "@/components/ui/EmphasisText";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { bookSessionLink } from "@/lib/booking";
import { contactLink, type NavigationLink } from "@/lib/content/navigation";
import type { ServicePageDefinition } from "@/lib/content/service-pages";
import { getContentBlock } from "@/lib/queries/content-blocks";
import {
  getFaqStructuredData,
  getServiceStructuredData,
  serializeStructuredData,
} from "@/lib/structured-data";
import { splitIntoParagraphs } from "@/lib/text";

const enquiryLink: NavigationLink = { label: "Enquire now", href: contactLink.href };
const questionLink: NavigationLink = { label: "Ask a question", href: contactLink.href };

/**
 * One service page (/yoga, /sound-healing, …), every word from its content
 * block. Static HTML with no client JavaScript, so it is fast and fully indexable.
 */
export async function ServicePageArticle({ servicePage }: { servicePage: ServicePageDefinition }) {
  const content = await getContentBlock(servicePage.blockKey);
  const isBookable = servicePage.callToAction === "book";
  const primaryLink = isBookable ? bookSessionLink : enquiryLink;

  const structuredData = [
    getServiceStructuredData({
      name: servicePage.title,
      description: content.metaDescription,
      path: servicePage.path,
    }),
    ...(content.questions.length > 0 ? [getFaqStructuredData(content.questions)] : []),
  ];

  const callsToAction = (
    <div className="mt-10 flex flex-col gap-3 sm:flex-row">
      <ButtonLink href={primaryLink.href}>{primaryLink.label}</ButtonLink>
      {isBookable && (
        <ButtonLink href={questionLink.href} variant="outline">
          {questionLink.label}
        </ButtonLink>
      )}
    </div>
  );

  return (
    <article className="py-16 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeStructuredData(structuredData) }}
      />
      <Container className="max-w-3xl">
        <Eyebrow className="mb-4">{servicePage.title}</Eyebrow>
        <h1 className="font-display text-4xl leading-[1.05] text-ink md:text-6xl">
          <EmphasisText text={content.headline} emphasisClassName="text-saffron-ink" />
        </h1>
        <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted">
          {splitIntoParagraphs(content.introduction).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {callsToAction}

        {content.sections.map((section) => (
          <section key={section.heading} className="reveal mt-16">
            <h2 className="font-display text-3xl leading-tight text-ink md:text-4xl">{section.heading}</h2>
            <ul className="mt-6 space-y-4">
              {section.points.map((point) => (
                <li key={point} className="flex gap-3 leading-relaxed text-muted">
                  <Check size={20} className="mt-0.5 shrink-0 text-saffron-ink" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          </section>
        ))}

        {content.note && <p className="mt-10 text-sm italic leading-relaxed text-faint">{content.note}</p>}

        {content.questions.length > 0 && (
          <section className="reveal mt-16">
            <h2 className="mb-6 font-display text-3xl leading-tight text-ink md:text-4xl">Common questions</h2>
            <FaqList questions={content.questions} />
          </section>
        )}

        <section className="reveal mt-16 rounded-[22px] bg-sand p-8 md:p-10">
          <h2 className="font-display text-3xl leading-tight text-ink">Ready to begin?</h2>
          <p className="mt-3 leading-relaxed text-muted">
            {isBookable
              ? "Pick a time that suits you, or ask me anything first."
              : "Tell me about your group and the dates you have in mind."}
          </p>
          {callsToAction}
        </section>
      </Container>
    </article>
  );
}
