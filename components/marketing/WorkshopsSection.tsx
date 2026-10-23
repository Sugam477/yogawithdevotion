import { ArrowRight, Check } from "lucide-react";
import { SoundRings } from "@/components/marketing/SoundRings";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmphasisText } from "@/components/ui/EmphasisText";
import type { NavigationLink } from "@/lib/content/navigation";
import type { WorkshopsContent } from "@/lib/validations/content";

type WorkshopsSectionProps = {
  content: WorkshopsContent;
  enquiryLink: NavigationLink;
};

export function WorkshopsSection({ content, enquiryLink }: WorkshopsSectionProps) {
  return (
    <section id="workshops" className="px-5 py-24 md:px-10 md:py-30">
      <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-[22px] bg-cinema">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 size-[520px] opacity-30"
        >
          <SoundRings />
        </div>

        <Container className="relative grid gap-12 py-20 md:py-24 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-on-cinema-2">
              Workshops &amp; retreats
            </p>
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

          <ul className="space-y-4 border-t border-cinema-line pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            {content.formats.map((format) => (
              <li key={format} className="flex items-center gap-3 text-on-cinema">
                <Check size={18} className="text-saffron" aria-hidden />
                {format}
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </section>
  );
}
