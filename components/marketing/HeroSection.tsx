import { Check } from "lucide-react";
import Image from "next/image";
import { SoundRings } from "@/components/marketing/SoundRings";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmphasisText } from "@/components/ui/EmphasisText";
import { joinClassNames } from "@/lib/class-names";
import type { NavigationLink } from "@/lib/content/navigation";
import type { HeroContent } from "@/lib/validations/content";

type HeroSectionProps = {
  content: HeroContent;
  bookSessionLink: NavigationLink;
};

/**
 * Video hero on the cinema surface — dark in both themes, as video is. The
 * poster is the LCP image, so the video never blocks the first paint.
 *
 * A horizontal video fills the section at every size. A vertical (phone) video
 * fills it on phones, and on wide screens moves into a framed panel beside the
 * copy, so it is shown whole instead of cropped to a thin strip.
 */
export function HeroSection({ content, bookSessionLink }: HeroSectionProps) {
  const hasMedia = Boolean(content.videoSource || content.posterSource);
  const isPortraitVideo = hasMedia && content.videoOrientation === "portrait";

  return (
    <section className="relative isolate flex min-h-[min(calc(100svh-4.5rem),60rem)] items-end overflow-hidden bg-cinema">
      {hasMedia ? <HeroMedia content={content} isPortrait={isPortraitVideo} /> : <HeroSoundRings />}

      {/* Darkens the lower half so the copy stays readable over any footage. */}
      <div
        aria-hidden="true"
        className={joinClassNames(
          "absolute inset-0 -z-10 bg-linear-to-t from-cinema via-cinema/60 to-cinema/10",
          // Beside a framed portrait video the copy sits on plain cinema, so no shade is needed.
          isPortraitVideo && "lg:hidden",
        )}
      />

      <Container className="animate-rise pb-16 pt-32 md:pb-24">
        {/* Leaves room on the right for the portrait panel on wide screens. */}
        <div className={joinClassNames(isPortraitVideo && "lg:max-w-[calc(100%-28rem)]")}>
          <p className="mb-6 text-xs font-bold uppercase tracking-[0.18em] text-on-cinema-2">
            {content.eyebrow}
          </p>
          <h1
            className={joinClassNames(
              "max-w-4xl font-display text-5xl leading-[1.02] text-on-cinema sm:text-6xl",
              // The column beside a portrait panel is narrower, so the headline steps down one size.
              isPortraitVideo ? "lg:text-7xl" : "lg:text-8xl",
            )}
          >
            <EmphasisText text={content.headline} emphasisClassName="text-saffron" />
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-on-cinema-2 md:text-xl">
            {content.description}
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/#services">Explore my services</ButtonLink>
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
        </div>
      </Container>
    </section>
  );
}

function HeroSoundRings() {
  return (
    <div
      aria-hidden="true"
      className="absolute -right-48 top-1/2 -z-20 size-180 -translate-y-1/2 opacity-50 md:-right-24 md:size-215"
    >
      <SoundRings />
    </div>
  );
}

/**
 * The poster and video. Always a child of the section (never of the animated
 * container), so it is positioned against the section at every size.
 */
function HeroMedia({ content, isPortrait }: { content: HeroContent; isPortrait: boolean }) {
  return (
    <div
      className={joinClassNames(
        "absolute inset-0 -z-20",
        // Wide screens: a tall rounded panel aligned with the container's right edge.
        isPortrait &&
          "lg:inset-auto lg:right-[max(2.5rem,calc((100%-1200px)/2+2.5rem))] lg:top-1/2 lg:z-0 lg:aspect-9/16 lg:h-[min(calc(100%-8rem),44rem)] lg:-translate-y-1/2 lg:overflow-hidden lg:rounded-[22px] lg:border lg:border-cinema-line",
      )}
    >
      {content.posterSource && (
        <Image
          src={content.posterSource}
          alt={content.posterAlternativeText}
          fill
          preload
          sizes={isPortrait ? "(min-width: 1024px) 400px, 100vw" : "100vw"}
          className="object-cover"
        />
      )}
      {content.videoSource && (
        // Muted + playsInline is what lets mobile browsers autoplay.
        // Hidden for reduced-motion users, who see the still poster instead.
        <video
          className="absolute inset-0 size-full object-cover motion-reduce:hidden"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={content.posterSource || undefined}
          aria-hidden="true"
        >
          <source src={content.videoSource} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
