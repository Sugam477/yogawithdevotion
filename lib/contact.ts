const DEFAULT_WHATSAPP_MESSAGE = "Hello! I would like to know more about your sessions.";

/** wa.me opens WhatsApp on phones and WhatsApp Web on desktop, with the message pre-filled. */
export function getWhatsappUrl(
  whatsappNumber: string,
  message: string = DEFAULT_WHATSAPP_MESSAGE,
): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
