/** Icon choices for service cards. Separate from the schemas so client forms can import it. */
export const SERVICE_ICON_NAMES = [
  "flower",
  "person-standing",
  "audio-waveform",
  "tent",
  "sunrise",
  "heart-handshake",
  "users",
] as const;

export type ServiceIconName = (typeof SERVICE_ICON_NAMES)[number];
