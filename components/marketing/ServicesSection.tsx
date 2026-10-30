import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ServiceIcon } from "@/components/marketing/ServiceIcon";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { NavigationLink } from "@/lib/content/navigation";
import { findServicePage } from "@/lib/content/service-pages";
import type { Service } from "@/lib/validations/content";

type ServicesSectionProps = {
  services: Service[];
  enquiryLink: NavigationLink;
};

export function ServicesSection({ services, enquiryLink }: ServicesSectionProps) {
  return (
    <section id="services" className="py-16 md:py-24">
      <Container>
        <SectionHeading
          eyebrow="Services"
          title={
            <>
              Four ways to <em className="italic">practise</em>
            </>
          }
          description="Begin wherever feels right. Each path leads back to the same steady, attentive practice."
        />

        {/* A swipeable row on phones — four stacked cards were a long scroll — and a grid from tablet up.
            `relative` keeps the cards' hidden screen-reader labels inside the row; without it they
            escaped the scroll box and made the whole page scroll sideways on phones. */}
        <ul className="relative -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:mt-14 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 xl:grid-cols-4 [&::-webkit-scrollbar]:hidden">
          {services.map((service) => (
            <li key={service.slug} id={service.slug} className="flex w-[82%] shrink-0 snap-start sm:w-auto">
              <ServiceCard service={service} enquiryHref={enquiryLink.href} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

const cardLinkClassName =
  "inline-flex min-h-11 items-center gap-2 font-semibold text-saffron-ink hover:gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron";

function ServiceCard({
  service,
  enquiryHref,
}: {
  service: Service;
  enquiryHref: string;
}) {
  const servicePage = findServicePage(service.slug);

  return (
    <Card className="flex h-full w-full flex-col p-6 hover-lift md:p-7">
      <span className="grid size-12 place-items-center rounded-full bg-saffron-soft text-saffron-ink">
        <ServiceIcon iconName={service.iconName} />
      </span>
      <h3 className="mt-6 text-xl font-semibold tracking-tight text-ink md:mt-8">
        {service.title}
      </h3>
      <p className="mt-3 flex-1 leading-relaxed text-muted">{service.description}</p>
      <div className="mt-6 flex flex-wrap gap-x-6">
        {servicePage && (
          <Link href={servicePage.path} className={cardLinkClassName}>
            Learn more <ArrowRight size={16} aria-hidden />
            <span className="sr-only">about {service.title}</span>
          </Link>
        )}
        <Link href={enquiryHref} className={cardLinkClassName}>
          Enquire now {!servicePage && <ArrowRight size={16} aria-hidden />}
          <span className="sr-only">about {service.title}</span>
        </Link>
      </div>
    </Card>
  );
}
