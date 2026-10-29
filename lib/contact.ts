const DEFAULT_WHATSAPP_MESSAGE = "Hello! I would like to know more about your sessions.";

/** wa.me opens WhatsApp on phones and WhatsApp Web on desktop, with the message pre-filled. */
export function getWhatsappUrl(
  whatsappNumber: string,
  message: string = DEFAULT_WHATSAPP_MESSAGE,
): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * ig.me opens a direct-message chat with her in the Instagram app (or on the
 * web). Null when the profile link has no username to message.
 */
export function getInstagramDirectMessageUrl(instagramUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(instagramUrl);
  } catch {
    return null;
  }
  if (!["instagram.com", "www.instagram.com"].includes(url.hostname)) return null;
  const username = url.pathname.split("/").filter(Boolean)[0];
  return username && /^[A-Za-z0-9._]{1,30}$/.test(username) ? `https://ig.me/m/${username}` : null;
}

/**
 * Where "Ask a question" should go: straight into a chat with her — WhatsApp
 * first, as most students use it, then Instagram DMs. Null when neither is set.
 */
export function getDirectMessageLink(
  contact: { whatsappNumber: string; instagramUrl: string },
  whatsappMessage?: string,
): { network: "whatsapp" | "instagram"; href: string } | null {
  if (contact.whatsappNumber) {
    return { network: "whatsapp", href: getWhatsappUrl(contact.whatsappNumber, whatsappMessage) };
  }
  const instagramDirectMessageUrl = getInstagramDirectMessageUrl(contact.instagramUrl);
  return instagramDirectMessageUrl ? { network: "instagram", href: instagramDirectMessageUrl } : null;
}

type SocialProfiles = { instagramUrl: string; youtubeUrl: string; facebookUrl: string };

/** Her social profiles that are filled in, in display order. Shared by the contact section and footer. */
export type SocialNetwork = "instagram" | "youtube" | "facebook";

export function getSocialProfileLinks(profiles: SocialProfiles) {
  const links: { network: SocialNetwork; label: string; href: string }[] = [
    { network: "instagram", label: "Instagram", href: profiles.instagramUrl },
    { network: "youtube", label: "YouTube", href: profiles.youtubeUrl },
    { network: "facebook", label: "Facebook", href: profiles.facebookUrl },
  ];
  return links.filter((link) => link.href !== "");
}
