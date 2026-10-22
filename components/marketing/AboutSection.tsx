import { Flower2 } from "lucide-react";
import { PhotoFrame, type Photo } from "@/components/marketing/PhotoFrame";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";

type AboutSectionProps = {
  name: string;
  biography: string[];
  disciplines: string[];
  photo?: Photo;
};

export function AboutSection({ name, biography, disciplines, photo }: AboutSectionProps) {
  return (
    <section id="about" className="py-24 md:py-30">
      <Container className="grid items-center gap-14 md:grid-cols-[1fr_1.15fr] md:gap-10 lg:gap-20">
        <PhotoFrame
          photo={photo}
          sizes="(min-width: 768px) 45vw, 100vw"
          className="aspect-[4/5] w-full bg-sand"
          placeholder={
            <div className="absolute inset-0 grid place-items-center text-saffron-line">
              <Flower2 size={120} strokeWidth={0.75} aria-hidden />
            </div>
          }
        />

        <div>
          <Eyebrow className="mb-4">About me</Eyebrow>
          <h2 className="font-display text-4xl leading-[1.05] text-ink md:text-5xl">
            Hello, I&rsquo;m <em className="italic text-saffron-ink">{name}</em>
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
            {biography.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <ul className="mt-8 flex flex-wrap gap-2">
            {disciplines.map((discipline) => (
              <li
                key={discipline}
                className="rounded-full border border-saffron-line bg-saffron-soft px-4 py-2 text-sm font-semibold text-saffron-ink"
              >
                {discipline}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
