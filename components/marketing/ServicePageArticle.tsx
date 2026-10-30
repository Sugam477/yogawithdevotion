import { Check, MessageCircle } from "lucide-react";
import { BrandSocialIcon } from "@/components/marketing/BrandSocialIcon";
import { FaqList } from "@/components/marketing/FaqList";
import { ButtonLink } from "@/components/ui/Button";
import { BackLink } from "@/components/ui/BackLink";
import { Container } from "@/components/ui/Container";
import { EmphasisText } from "@/components/ui/EmphasisText";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { bookSessionLink } from "@/lib/booking";
import { getDirectMessageLink } from "@/lib/contact";
import { contactLink } from "@/lib/content/navigation";
import type { ServicePageDefinition } from "@/lib/content/service-pages";
import { getContentBlock } from "@/lib/queries/content-blocks";
import {
  getFaqStructuredData,
  getServiceStructuredData,
  serializeStructuredData,
} from "@/lib/structured-data";
import { splitIntoParagraphs } from "@/lib/text";

/**
 * One service page (/yoga, /sound-healing, …), every word from its content
 * block. Static HTML with no client JavaScript, so it is fast and fully indexable.
 */
export async function ServicePageArticle({ servicePage }: { servicePage: ServicePageDefinition }) {
  const [content, contact] = await Promise.all([
    getContentBlock(servicePage.blockKey),
    getContentBlock("site.contact"),
  ]);
  const isBookable = servicePage.callToAction === "book";
  // Questions open a chat with her rather than leaving for the home page's contact section.
  const directMessageLink = getDirectMessageLink(
    contact,
    `Hello! I have a question about ${servicePage.title.toLowerCase()}.`,
  );
  const enquiryLinkProps = directMessageLink
    ? { href: directMessageLink.href, target: "_blank", rel: "noopener noreferrer" }
    : { href: contactLink.href };
  const enquiryIcon =
    directMessageLink?.network === "instagram" ? (
      <BrandSocialIcon network="instagram" className="size-6" />
    ) : (
      <MessageCircle size={18} aria-hidden />
    );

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
      {isBookable ? (
        <>
          <ButtonLink href={bookSessionLink.href}>{bookSessionLink.label}</ButtonLink>
          <ButtonLink {...enquiryLinkProps} variant="outline">
            {enquiryIcon} Ask a question
          </ButtonLink>
        </>
      ) : (
        <ButtonLink {...enquiryLinkProps}>
          {enquiryIcon} Enquire now
        </ButtonLink>
      )}
    </div>
  );

  return (
    <article className="pb-16 pt-6 md:pb-24 md:pt-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeStructuredData(structuredData) }}
      />
      <Container className="max-w-3xl">
        <BackLink href="/" label="Home" className="mb-8" />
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
