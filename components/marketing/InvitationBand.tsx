import { ArrowRight } from "lucide-react";
import { SoundRings } from "@/components/marketing/SoundRings";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function InvitationBand() {
  return (
    <section className="px-5 pb-24 md:px-10 md:pb-30">
      <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-[22px] bg-cinema">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 size-[520px] opacity-40"
        >
          <SoundRings />
        </div>

        <Container className="relative py-20 md:py-28">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-on-cinema-2">
            Begin today
          </p>
          <h2 className="mt-5 max-w-2xl font-display text-5xl leading-[1.02] text-on-cinema md:text-6xl">
            Begin with a free <em className="italic">preview</em>
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-on-cinema-2">
            Every course opens with lessons you can watch before you buy. Find
            the one that feels like yours.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="#offerings">
              Explore the practice <ArrowRight size={18} aria-hidden />
            </ButtonLink>
            <ButtonLink href="#how-it-begins" variant="onCinema">
              How it works
            </ButtonLink>
          </div>
        </Container>
      </div>
    </section>
  );
}
