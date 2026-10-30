import { ArrowRight, Flower2 } from "lucide-react";
import Link from "next/link";
import { PhotoFrame } from "@/components/marketing/PhotoFrame";
import { BackLink } from "@/components/ui/BackLink";
import { Container } from "@/components/ui/Container";
import { EmphasisText } from "@/components/ui/EmphasisText";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { joinClassNames } from "@/lib/class-names";
import type { AboutContent } from "@/lib/validations/content";

type AboutSectionProps = {
  content: AboutContent;
  /**
   * "teaser" on the home page: the first paragraph and a link to the rest, so
   * the page stays short on phones. "page" is the full /about page.
   */
  variant?: "teaser" | "page";
};

export function AboutSection({ content, variant = "teaser" }: AboutSectionProps) {
  const isPage = variant === "page";
  const Heading = isPage ? "h1" : "h2";
  const paragraphs = isPage ? content.biography : content.biography.slice(0, 1);
  const photo = content.photoSource
    ? { src: content.photoSource, alt: content.photoAlternativeText }
    : undefined;

  return (
    <section id="about" className={isPage ? "pb-20 pt-6 md:pb-24 md:pt-10" : "py-16 md:py-24"}>
      {isPage && (
        <Container>
          <BackLink href="/" label="Home" className="mb-8" />
        </Container>
      )}
      <Container className="grid items-center gap-10 md:grid-cols-[1fr_1.15fr] md:gap-10 lg:gap-20">
        <PhotoFrame
          photo={photo}
          sizes="(min-width: 768px) 45vw, 100vw"
          // A shorter crop on phones keeps the home page from becoming one long photo.
          className={joinClassNames("w-full bg-sand md:aspect-[4/5]", isPage ? "aspect-[4/5]" : "aspect-[4/3]")}
          placeholder={
            <div className="absolute inset-0 grid place-items-center text-saffron-line">
              <Flower2 size={120} strokeWidth={0.75} aria-hidden />
            </div>
          }
        />

        <div>
          <Eyebrow className="mb-4">About me</Eyebrow>
          <Heading className="font-display text-4xl leading-[1.05] text-ink md:text-5xl">
            <EmphasisText text={content.headline} emphasisClassName="text-saffron-ink" />
          </Heading>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <ul className="mt-8 flex flex-wrap gap-2">
            {content.disciplines.map((discipline) => (
              <li
                key={discipline}
                className="rounded-full border border-saffron-line bg-saffron-soft px-4 py-2 text-sm font-semibold text-saffron-ink"
              >
                {discipline}
              </li>
            ))}
          </ul>

          {!isPage && (
            <Link
              href="/about"
              className="mt-8 inline-flex min-h-11 items-center gap-2 font-semibold text-saffron-ink hover:gap-3"
            >
              More about me <ArrowRight size={16} aria-hidden />
            </Link>
          )}
        </div>
      </Container>
    </section>
  );
}
