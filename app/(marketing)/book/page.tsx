import { Flower2, Mail, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { BookingOptions } from "@/components/marketing/BookingOptions";
import { BrandSocialIcon } from "@/components/marketing/BrandSocialIcon";
import { toSessionTypeCardData } from "@/components/marketing/SessionTypeCard";
import { BackLink } from "@/components/ui/BackLink";
import { Container } from "@/components/ui/Container";
import { EmphasisText } from "@/components/ui/EmphasisText";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { calUsername } from "@/lib/booking";
import { getInstagramDirectMessageUrl, getWhatsappUrl } from "@/lib/contact";
import { isPaidSessionBookingEnabled } from "@/lib/env";
import { getContentBlock } from "@/lib/queries/content-blocks";
import { getPublishedSessionTypes } from "@/lib/queries/session-types";
import { baseOpenGraph, baseTwitter } from "@/lib/site-metadata";

const PAGE_TITLE = "Book a 1:1 session";
const PAGE_DESCRIPTION =
  "One-to-one online yoga, Pilates and sound healing sessions. Ask your questions, get a practice made for your body, and book a time that suits you.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/book" },
  openGraph: { ...baseOpenGraph, title: PAGE_TITLE, description: PAGE_DESCRIPTION, url: "/book" },
  twitter: { ...baseTwitter, title: PAGE_TITLE, description: PAGE_DESCRIPTION },
};

const paidSteps = ["Choose a session and pay by UPI or card", "Pick a time from my calendar", "Join the video call — the link arrives by email"];
const freeSteps = ["Pick a time from my calendar", "Get the video call link by email", "Join from home, wherever you are"];

const quickContactClassName =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-saffron-line hover:text-saffron-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron";

/**
 * A short page for the "Connect with me personally" link in her Instagram bio:
 * who she is, how booking works, and the sessions — without the whole home page.
 */
export default async function BookPage() {
  const [about, contact, sessionTypes] = await Promise.all([
    getContentBlock("home.about"),
    getContentBlock("site.contact"),
    // Paid sessions are only sold once the whole pay-then-book flow is configured.
    isPaidSessionBookingEnabled ? getPublishedSessionTypes() : [],
  ]);
  const hasPaidSessions = sessionTypes.length > 0;
  const steps = hasPaidSessions ? paidSteps : freeSteps;
  const instagramDirectMessageUrl = getInstagramDirectMessageUrl(contact.instagramUrl);

  return (
    <section className="pb-14 pt-6 md:pb-20 md:pt-10">
      <Container>
        <BackLink href="/" label="Home" />
        <div className="mx-auto max-w-2xl text-center">
          <div className="relative mx-auto size-28 overflow-hidden rounded-full bg-sand ring-4 ring-saffron-soft md:size-32">
            {about.photoSource ? (
              <Image
                src={about.photoSource}
                alt={about.photoAlternativeText}
                fill
                sizes="128px"
                preload
                className="object-cover"
              />
            ) : (
              <span className="grid h-full place-items-center text-saffron-line">
                <Flower2 size={56} strokeWidth={1} aria-hidden />
              </span>
            )}
          </div>

          <Eyebrow className="mt-8">1:1 sessions · online</Eyebrow>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] text-ink md:text-6xl">
            <EmphasisText text="Connect with me *personally*" emphasisClassName="text-saffron-ink" />
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            A one-to-one session, just for you. Ask your questions, get a practice shaped around your body,
            or simply begin — at your own pace.
          </p>

          {(instagramDirectMessageUrl || contact.whatsappNumber || contact.email) && (
            <div className="mt-8">
              <p className="text-sm text-faint">Have a question first?</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {instagramDirectMessageUrl && (
                  <a href={instagramDirectMessageUrl} target="_blank" rel="noopener noreferrer" className={quickContactClassName}>
                    <BrandSocialIcon network="instagram" className="size-6" /> Message on Instagram
                  </a>
                )}
                {contact.whatsappNumber && (
                  <a href={getWhatsappUrl(contact.whatsappNumber)} target="_blank" rel="noopener noreferrer" className={quickContactClassName}>
                    <MessageCircle size={16} aria-hidden /> WhatsApp
                  </a>
                )}
                {!instagramDirectMessageUrl && !contact.whatsappNumber && contact.email && (
                  <a href={`mailto:${contact.email}`} className={quickContactClassName}>
                    <Mail size={16} aria-hidden /> Email me
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {calUsername ? (
          <>
            <ol className="mx-auto mt-14 grid max-w-4xl gap-3 sm:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step} className="flex items-center gap-3 rounded-2xl bg-sand p-4 text-sm text-ink sm:flex-col sm:p-5 sm:text-center">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-saffron text-sm font-bold text-on-saffron">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <BookingOptions calUsername={calUsername} sessionTypes={sessionTypes.map(toSessionTypeCardData)} />
          </>
        ) : (
          <p className="mx-auto mt-14 max-w-md rounded-2xl border border-dashed border-line p-6 text-center text-muted">
            Online booking opens soon. Until then, send me a message and we&rsquo;ll find a time together.
          </p>
        )}
      </Container>
    </section>
  );
}
