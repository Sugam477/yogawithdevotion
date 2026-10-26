import { Mail, MapPin, MessageCircle } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { getSocialProfileLinks, getWhatsappUrl } from "@/lib/contact";
import type { ContactContent } from "@/lib/validations/content";

type ContactSectionProps = {
  content: ContactContent;
};

export function ContactSection({ content }: ContactSectionProps) {
  const { whatsappNumber, email, location } = content;
  const socialProfileLinks = getSocialProfileLinks(content);
  const hasAnyContactDetail = Boolean(whatsappNumber || email || location || socialProfileLinks.length > 0);

  return (
    <section id="contact" className="bg-sand py-24 md:py-30">
      <Container className="text-center">
        <Eyebrow className="mb-4">Contact</Eyebrow>
        <h2 className="mx-auto max-w-2xl font-display text-4xl leading-[1.05] text-ink md:text-6xl">
          Let&rsquo;s practise <em className="italic text-saffron-ink">together</em>
        </h2>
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

        <ul className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-muted">
          {socialProfileLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center underline-offset-4 hover:text-ink hover:underline"
              >
                {link.label}
              </a>
            </li>
          ))}
          {location && (
            <li className="flex items-center gap-2">
              <MapPin size={16} aria-hidden /> {location}
            </li>
          )}
        </ul>

        {!hasAnyContactDetail && (
          <p className="text-sm text-faint">Contact details coming soon.</p>
        )}
      </Container>
    </section>
  );
}
