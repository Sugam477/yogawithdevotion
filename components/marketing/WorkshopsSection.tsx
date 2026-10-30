import { ArrowRight, Check } from "lucide-react";
import { SoundRings } from "@/components/marketing/SoundRings";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmphasisText } from "@/components/ui/EmphasisText";
import { FramedImage } from "@/components/ui/FramedImage";
import { joinClassNames } from "@/lib/class-names";
import type { NavigationLink } from "@/lib/content/navigation";
import type { WorkshopsContent } from "@/lib/validations/content";

type WorkshopsSectionProps = {
  content: WorkshopsContent;
  enquiryLink: NavigationLink;
};

export function WorkshopsSection({ content, enquiryLink }: WorkshopsSectionProps) {
  const hasPhoto = Boolean(content.photoSource);

  return (
    <section id="workshops" className="px-5 py-20 md:px-10 md:py-24">
      <div className="group relative mx-auto max-w-[1400px] overflow-hidden rounded-[22px] bg-cinema">
        {hasPhoto ? (
          // On phones the photo sits above the text and fades into the card; on wide screens it fills the card.
          <div className="absolute inset-x-0 top-0 aspect-[4/3] overflow-hidden lg:inset-0 lg:aspect-auto">
            <div className="absolute inset-0 transition-transform duration-[2000ms] ease-out motion-safe:group-hover:scale-105">
              <FramedImage
                src={content.photoSource}
                alt={content.photoAlternativeText}
                sizes="(min-width: 1400px) 1400px, 100vw"
                framing={content.photoFraming}
              />
            </div>
            {/* Darkens the side the text sits on, so it stays readable on any photo. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-cinema via-cinema/30 via-40% to-transparent lg:bg-linear-to-r lg:from-cinema/95 lg:from-25% lg:via-cinema/60 lg:via-55% lg:to-cinema/5"
            />
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-32 size-[520px] opacity-30"
          >
            <SoundRings />
          </div>
        )}

        <Container
          className={joinClassNames(
            "relative grid gap-12 pb-20 md:pb-24 lg:grid-cols-[1.3fr_1fr] lg:items-end",
            // Leaves room for the photo above the text on phones.
            hasPhoto ? "pt-[60vw] lg:pt-28" : "pt-20 md:pt-24",
          )}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-saffron">Workshops &amp; retreats</p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.05] text-on-cinema md:text-6xl">
              <EmphasisText text={content.headline} />
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-on-cinema-2">
              {content.description}
            </p>
            <ButtonLink href={enquiryLink.href} className="mt-10">
              Host a workshop with me <ArrowRight size={18} aria-hidden />
            </ButtonLink>
          </div>

          {content.formats.length > 0 && (
            <div
              className={joinClassNames(
                // A frosted panel keeps the list readable over a photo; without one, a simple divider is enough.
                hasPhoto
                  ? "rounded-2xl border border-on-cinema/15 bg-cinema/50 p-6 backdrop-blur-md md:p-8"
                  : "border-t border-cinema-line pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0",
              )}
            >
              <p className="text-sm font-semibold text-on-cinema-2">Perfect for</p>
              <ul className="mt-4 space-y-4">
                {content.formats.map((format) => (
                  <li key={format} className="flex items-center gap-3 text-on-cinema">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-saffron/15 text-saffron">
                      <Check size={15} aria-hidden />
                    </span>
                    {format}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </div>
    </section>
  );
}
