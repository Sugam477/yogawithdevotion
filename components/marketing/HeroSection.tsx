import { Check } from "lucide-react";
import Image from "next/image";
import { HeroVideo } from "@/components/marketing/HeroVideo";
import { SoundRings } from "@/components/marketing/SoundRings";
import { ButtonLink, getButtonClassName } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmphasisText } from "@/components/ui/EmphasisText";
import { SectionScrollLink } from "@/components/ui/SectionScrollLink";
import type { NavigationLink } from "@/lib/content/navigation";
import { getObjectPosition, parseImageFraming } from "@/lib/image-framing";
import type { HeroContent } from "@/lib/validations/content";

type HeroSectionProps = {
  content: HeroContent;
  bookSessionLink: NavigationLink;
};

/**
 * Full-bleed video hero on the cinema surface — dark in both themes, as video is.
 * The poster is the LCP image, so the video never blocks the first paint.
 */
export function HeroSection({ content, bookSessionLink }: HeroSectionProps) {
  return (
    <section className="relative isolate flex min-h-[min(calc(100svh-4.5rem),60rem)] items-end overflow-hidden bg-cinema">
      <HeroBackground content={content} />

      {/* Darkens the lower half so the copy stays readable over any footage. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-cinema via-cinema/45 to-transparent"
      />
      {/* On wide screens the copy sits on the left, so that side is shaded too. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden bg-linear-to-r from-cinema/80 via-cinema/25 to-transparent md:block"
      />

      {/* No entrance fade here: this copy is the phone LCP, and a fade delays it. */}
      <Container className="pb-16 pt-32 md:pb-24">
        <p className="mb-6 text-xs font-bold uppercase tracking-[0.18em] text-on-cinema-2">
          {content.eyebrow}
        </p>
        <h1 className="max-w-4xl font-display text-5xl leading-[1.02] text-on-cinema sm:text-6xl lg:text-8xl">
          <EmphasisText text={content.headline} emphasisClassName="text-saffron" />
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed text-on-cinema-2 md:text-xl">
          {content.description}
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <SectionScrollLink sectionId="services" className={getButtonClassName("primary")}>
            Explore my services
          </SectionScrollLink>
          <ButtonLink href={bookSessionLink.href} variant="onCinema">
            {bookSessionLink.label}
          </ButtonLink>
        </div>

        <ul className="mt-12 flex flex-col gap-3 text-sm text-on-cinema-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
          {content.assurances.map((assurance) => (
            <li key={assurance} className="flex items-center gap-2">
              <Check size={16} className="text-saffron" aria-hidden />
              {assurance}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function HeroBackground({ content }: { content: HeroContent }) {
  const backgroundPosition = getObjectPosition(parseImageFraming(content.backgroundFraming));
  if (!content.videoSource && !content.posterSource) {
    return (
      <div
        aria-hidden="true"
        className="absolute -right-48 top-1/2 -z-20 size-180 -translate-y-1/2 opacity-50 md:-right-24 md:size-215"
      >
        <SoundRings />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 -z-20">
      {content.posterSource && (
        <Image
          src={content.posterSource}
          alt={content.posterAlternativeText}
          fill
          preload
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: backgroundPosition }}
        />
      )}
      {content.videoSource && (
        <HeroVideo
          source={content.videoSource}
          mobileSource={content.mobileVideoSource}
          objectPosition={backgroundPosition}
        />
      )}
    </div>
  );
}
