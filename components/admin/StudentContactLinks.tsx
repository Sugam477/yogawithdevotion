import { Mail, MessageCircle, Phone } from "lucide-react";
import { getWhatsappUrl } from "@/lib/contact";

type StudentContactLinksProps = {
  name: string | null;
  email: string;
  whatsapp: string | null;
  /** Round icon-only buttons, for tight lists such as the admin overview. */
  isCompact?: boolean;
};


/** One-tap ways for the teacher to reach a student: email, WhatsApp chat and a phone call. */
export function StudentContactLinks({ name, email, whatsapp, isCompact = false }: StudentContactLinksProps) {
  const greeting = name ? `Hello ${name.split(" ")[0]}!` : "Hello!";
  const className = isCompact ? "icon-button" : "chip";
  const personName = name || email;

  function renderLabel(label: string) {
    return isCompact ? <span className="sr-only">{`${label} ${personName}`}</span> : label;
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a href={`mailto:${email}`} className={className} title={isCompact ? "Email" : undefined}>
        <Mail size={16} aria-hidden /> {renderLabel("Email")}
      </a>
      {whatsapp && (
        <>
          <a
            href={getWhatsappUrl(whatsapp, greeting)}
            target="_blank"
            rel="noopener noreferrer"
            className={className}
            title={isCompact ? "WhatsApp" : undefined}
          >
            <MessageCircle size={16} aria-hidden /> {renderLabel("WhatsApp")}
          </a>
          <a href={`tel:+${whatsapp}`} className={className} title={isCompact ? "Call" : undefined}>
            <Phone size={16} aria-hidden /> {renderLabel("Call")}
          </a>
        </>
      )}
    </div>
  );
}
