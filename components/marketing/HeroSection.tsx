import { Check } from "lucide-react";
import Image from "next/image";
import { SoundRings } from "@/components/marketing/SoundRings";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type { NavigationLink } from "@/lib/content/home";

type HeroMedia = { videoSrc: string; posterSrc: string; posterAlt: string };

type HeroSectionProps = {
  assurances: string[];
  bookSessionLink: NavigationLink;
  media: HeroMedia;
};

/**
 * Full-bleed video hero on the cinema surface — dark in both themes, as video is.
 * The poster is the LCP image, so the video never blocks the first paint.
 */
export function HeroSection({ assurances, bookSessionLink, media }: HeroSectionProps) {
  return (
    <section className="relative isolate flex min-h-[min(calc(100svh-4.5rem),60rem)] items-end overflow-hidden bg-cinema">
      <HeroBackground media={media} />

      {/* Darkens the lower half so the copy stays readable over any footage. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-cinema via-cinema/60 to-cinema/10"
      />

      <Container className="animate-rise pb-16 pt-32 md:pb-24">
        <p className="mb-6 text-xs font-bold uppercase tracking-[0.18em] text-on-cinema-2">
          Yoga · Pilates · Breathwork · Sound healing
        </p>
        <h1 className="max-w-4xl font-display text-5xl leading-[1.02] text-on-cinema sm:text-6xl lg:text-8xl">
          Yoga, movement &amp; holistic{" "}
          <em className="italic text-saffron">wellness</em>
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed text-on-cinema-2 md:text-xl">
          Build strength, cultivate awareness and reconnect with yourself through
          yoga, Pilates, breathwork and sound healing.
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/#services">Explore my services</ButtonLink>
          <ButtonLink href={bookSessionLink.href} variant="onCinema">
            {bookSessionLink.label}
          </ButtonLink>
        </div>

        <ul className="mt-12 flex flex-col gap-3 text-sm text-on-cinema-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
          {assurances.map((assurance) => (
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

function HeroBackground({ media }: { media: HeroMedia }) {
  if (!media.videoSrc && !media.posterSrc) {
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
      {media.posterSrc && (
        <Image
          src={media.posterSrc}
          alt={media.posterAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      )}
      {media.videoSrc && (
        // Muted + playsInline is what lets mobile browsers autoplay.
        // Hidden for reduced-motion users, who see the still poster instead.
        <video
          className="absolute inset-0 size-full object-cover motion-reduce:hidden"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={media.posterSrc || undefined}
          aria-hidden="true"
        >
          <source src={media.videoSrc} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
