import { ArrowRight, CalendarHeart, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandSocialIcon } from "@/components/marketing/BrandSocialIcon";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

type NextStepsSectionProps = {
  /** Null until online booking is set up. */
  bookingHref: string | null;
  /** How many weekly classes there are; the class step shows only when there is at least one. */
  weeklyClassCount: number;
  /** Her Instagram DMs, or null without an Instagram link. */
  directMessageHref: string | null;
};

type NextStep = {
  title: string;
  description: string;
  href: string;
  icon: ReactNode;
  isExternal?: boolean;
};

function renderIcon(Icon: LucideIcon) {
  return (
    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-saffron-soft text-saffron-ink">
      <Icon size={22} aria-hidden />
    </span>
  );
}

/**
 * The home page's short "what now?" — one tap to booking, classes or a chat.
 * The calendar and timetable live on their own pages, so the home page stays short.
 */
export function NextStepsSection({ bookingHref, weeklyClassCount, directMessageHref }: NextStepsSectionProps) {
  const steps: NextStep[] = [
    ...(bookingHref
      ? [{ title: "Book a 1:1 session", description: "Online, at a time that suits you.", href: bookingHref, icon: renderIcon(CalendarHeart) }]
      : []),
    ...(weeklyClassCount > 0
      ? [
          {
            title: "Join a weekly class",
            description: weeklyClassCount === 1 ? "1 class every week." : `${weeklyClassCount} classes every week.`,
            href: "/classes",
            icon: renderIcon(Users),
          },
        ]
      : []),
    ...(directMessageHref
      ? [
          {
            title: "Ask me anything",
            description: "Message me on Instagram.",
            href: directMessageHref,
            icon: <BrandSocialIcon network="instagram" className="size-12 shrink-0" />,
            isExternal: true,
          },
        ]
      : []),
  ];
  if (steps.length === 0) return null;

  return (
    <section id="begin" className="py-16 md:py-24">
      <Container>
        <SectionHeading
          eyebrow="Begin"
          title={
            <>
              Ready to <em className="italic">begin</em>?
            </>
          }
          isCentered
        />
        <ul className="mx-auto mt-10 grid max-w-5xl gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
          {steps.map((step) => (
            <li key={step.title}>
              <Link
                href={step.href}
                {...(step.isExternal && { target: "_blank", rel: "noopener noreferrer" })}
                className="group flex h-full items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition duration-300 hover:-translate-y-0.5 hover:border-saffron-line hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron md:flex-col md:items-start md:p-6"
              >
                {step.icon}
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{step.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">{step.description}</span>
                </span>
                <ArrowRight
                  size={18}
                  aria-hidden
                  className="shrink-0 text-saffron-ink transition-transform group-hover:translate-x-1 md:self-end"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
