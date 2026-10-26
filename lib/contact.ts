const DEFAULT_WHATSAPP_MESSAGE = "Hello! I would like to know more about your sessions.";

/** wa.me opens WhatsApp on phones and WhatsApp Web on desktop, with the message pre-filled. */
export function getWhatsappUrl(
  whatsappNumber: string,
  message: string = DEFAULT_WHATSAPP_MESSAGE,
): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

type SocialProfiles = { instagramUrl: string; youtubeUrl: string; facebookUrl: string };

/** Her social profiles that are filled in, in display order. Shared by the contact section and footer. */
export function getSocialProfileLinks(profiles: SocialProfiles) {
  return [
    { label: "Instagram", href: profiles.instagramUrl },
    { label: "YouTube", href: profiles.youtubeUrl },
    { label: "Facebook", href: profiles.facebookUrl },
  ].filter((link) => link.href !== "");
}
