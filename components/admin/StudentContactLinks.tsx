import { Mail, MessageCircle, Phone } from "lucide-react";
import { getWhatsappUrl } from "@/lib/contact";

type StudentContactLinksProps = {
  name: string | null;
  email: string;
  whatsapp: string | null;
};

const contactLinkClassName =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-ink hover:border-saffron-line hover:text-saffron-ink";

/** One-tap ways for the teacher to reach a student: email, WhatsApp chat and a phone call. */
export function StudentContactLinks({ name, email, whatsapp }: StudentContactLinksProps) {
  const greeting = name ? `Hello ${name.split(" ")[0]}!` : "Hello!";
  return (
    <div className="flex flex-wrap gap-2">
      <a href={`mailto:${email}`} className={contactLinkClassName}>
        <Mail size={16} aria-hidden /> Email
      </a>
      {whatsapp && (
        <>
          <a href={getWhatsappUrl(whatsapp, greeting)} target="_blank" rel="noopener noreferrer" className={contactLinkClassName}>
            <MessageCircle size={16} aria-hidden /> WhatsApp
          </a>
          <a href={`tel:+${whatsapp}`} className={contactLinkClassName}>
            <Phone size={16} aria-hidden /> Call
          </a>
        </>
      )}
    </div>
  );
}
