import { Mail, MapPin, MessageCircle } from "lucide-react";
import { SocialCommunityCards } from "@/components/marketing/SocialCommunityCards";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { getSocialProfileLinks, getWhatsappUrl } from "@/lib/contact";
import type { ContactContent } from "@/lib/validations/content";

type ContactSectionProps = {
  content: ContactContent;
  /** h1 on the /contact page, h2 where it is one section of the home page. */
  headingLevel?: "h1" | "h2";
};

export function ContactSection({ content, headingLevel: Heading = "h2" }: ContactSectionProps) {
  const { whatsappNumber, email, location } = content;
  const socialProfileLinks = getSocialProfileLinks(content);
  const hasAnyContactDetail = Boolean(whatsappNumber || email || location || socialProfileLinks.length > 0);

  return (
    <section id="contact" className="bg-sand py-20 md:py-24">
      <Container className="text-center">
        <Eyebrow className="mb-4">Contact</Eyebrow>
        <Heading className="mx-auto max-w-2xl font-display text-4xl leading-[1.05] text-ink md:text-6xl">
          Let&rsquo;s practise <em className="italic text-saffron-ink">together</em>
        </Heading>
        <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-muted">
          Tell me a little about what you are looking for — a class, a private
          session or a workshop — and I will get back to you.
        </p>

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          {whatsappNumber && (
            <ButtonLink href={getWhatsappUrl(whatsappNumber)} variant="secondary">
              <MessageCircle size={18} aria-hidden /> Enquire on WhatsApp
            </ButtonLink>
          )}
          {email && (
            // The main button when there is no WhatsApp number.
            <ButtonLink href={`mailto:${email}`} variant={whatsappNumber ? "outline" : "primary"}>
              <Mail size={18} aria-hidden /> {email}
            </ButtonLink>
          )}
        </div>

        {location && (
          <p className="mt-8 flex items-center justify-center gap-2 text-muted">
            <MapPin size={16} aria-hidden /> {location}
          </p>
        )}

        <SocialCommunityCards contact={content} />

        {!hasAnyContactDetail && (
          <p className="mt-6 text-sm text-faint">Contact details coming soon.</p>
        )}
      </Container>
    </section>
  );
}
