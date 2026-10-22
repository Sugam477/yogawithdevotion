import { Check } from "lucide-react";
import { SoundRings } from "@/components/marketing/SoundRings";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";

type HeroSectionProps = {
  assurances: string[];
};

export function HeroSection({ assurances }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden">
      {/* Warm glow behind the headline, built from tokens so it flips with the theme. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 size-[640px] rounded-full bg-[radial-gradient(closest-side,var(--saffron-soft),transparent)]"
      />

      <Container className="relative grid items-center gap-14 pb-20 pt-14 md:pb-28 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <Eyebrow className="animate-rise mb-6">
            Yoga &amp; sound healing · online
          </Eyebrow>
          <h1 className="animate-rise font-display text-6xl leading-[0.98] text-ink [animation-delay:80ms] sm:text-7xl lg:text-8xl">
            Practice with <em className="italic text-saffron-ink">devotion</em>
          </h1>
          <p className="animate-rise mt-7 max-w-xl text-lg leading-relaxed text-muted [animation-delay:160ms] md:text-xl">
            Unhurried yoga and sound healing for body and breath. Learn at your
            own pace with courses you keep for life, or join a live class from
            wherever you are.
          </p>

          <div className="animate-rise mt-10 flex flex-col gap-3 [animation-delay:240ms] sm:flex-row">
            <ButtonLink href="#offerings">Start your practice</ButtonLink>
            <ButtonLink href="#how-it-begins" variant="outline">
              How it works
            </ButtonLink>
          </div>

          <ul className="animate-rise mt-10 flex flex-col gap-3 text-sm text-muted [animation-delay:320ms] sm:flex-row sm:flex-wrap sm:gap-x-6">
            {assurances.map((assurance) => (
              <li key={assurance} className="flex items-center gap-2">
                <Check size={16} className="text-green" aria-hidden />
                {assurance}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-rise relative aspect-square w-full overflow-hidden rounded-[22px] bg-cinema [animation-delay:200ms] lg:aspect-[4/5]">
          <div className="absolute inset-0 grid place-items-center p-8">
            <SoundRings />
          </div>
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-cinema to-transparent p-6 pt-20">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-on-cinema-2">
              Sound healing
            </p>
            <p className="mt-2 font-display text-3xl text-on-cinema">
              Rest in <em className="italic">resonance</em>
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
