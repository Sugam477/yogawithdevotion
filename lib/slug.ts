/** "Sound Healing & Breath" → "sound-healing-breath". For web address names and anchors. */
export function createSlugFromTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
