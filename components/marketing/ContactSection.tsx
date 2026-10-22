import { Mail, MapPin, MessageCircle } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { getWhatsappUrl } from "@/lib/contact";
import type { ContactDetails } from "@/lib/content/home";

type ContactSectionProps = {
  contactDetails: ContactDetails;
};

export function ContactSection({ contactDetails }: ContactSectionProps) {
  const { whatsappNumber, email, instagramUrl, youtubeUrl, location } =
    contactDetails;
  const hasAnyContactDetail = Boolean(
    whatsappNumber || email || instagramUrl || youtubeUrl || location,
  );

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
            <ButtonLink href={`mailto:${email}`} variant="outline">
              <Mail size={18} aria-hidden /> {email}
            </ButtonLink>
          )}
        </div>

        <ul className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-muted">
          {instagramUrl && (
            <li>
              <a href={instagramUrl} className="underline-offset-4 hover:text-ink hover:underline">
                Instagram
              </a>
            </li>
          )}
          {youtubeUrl && (
            <li>
              <a href={youtubeUrl} className="underline-offset-4 hover:text-ink hover:underline">
                YouTube
              </a>
            </li>
          )}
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
