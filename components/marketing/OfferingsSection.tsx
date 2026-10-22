import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Offering } from "@/lib/content/home";

type OfferingsSectionProps = {
  offerings: Offering[];
};

export function OfferingsSection({ offerings }: OfferingsSectionProps) {
  return (
    <section id="offerings" className="py-24 md:py-30">
      <Container>
        <SectionHeading
          eyebrow="Ways to practise"
          title={
            <>
              Four doors, one <em className="italic">practice</em>
            </>
          }
          description="Begin wherever feels right. Each path leads back to the same steady, attentive practice."
        />

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {offerings.map((offering, index) => (
            <li key={offering.title}>
              <OfferingCard offering={offering} position={index + 1} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function OfferingCard({
  offering,
  position,
}: {
  offering: Offering;
  position: number;
}) {
  const OfferingIcon = offering.icon;

  return (
    <Card className="group flex h-full flex-col p-7 transition-colors hover:border-saffron-line">
      <div className="flex items-center justify-between">
        <span className="grid size-12 place-items-center rounded-full bg-saffron-soft text-saffron-ink transition-colors group-hover:bg-saffron group-hover:text-on-saffron">
          <OfferingIcon size={22} strokeWidth={1.75} aria-hidden />
        </span>
        <span className="font-display text-2xl text-faint">
          {String(position).padStart(2, "0")}
        </span>
      </div>
      <h3 className="mt-10 text-xl font-semibold tracking-tight text-ink">
        {offering.title}
      </h3>
      <p className="mt-3 leading-relaxed text-muted">{offering.description}</p>
    </Card>
  );
}
