/**
 * The opening of a longer text, cut at a word boundary: for card summaries and
 * meta descriptions (search engines show about 155 characters).
 */
export function summarizeText(text: string, maximumLength: number): string {
  const singleLineText = text.replace(/\s+/g, " ").trim();
  if (singleLineText.length <= maximumLength) return singleLineText;

  const cutText = singleLineText.slice(0, maximumLength - 1);
  const lastSpaceIndex = cutText.lastIndexOf(" ");
  return `${(lastSpaceIndex > 0 ? cutText.slice(0, lastSpaceIndex) : cutText).replace(/[\s.,;:–—-]+$/, "")}…`;
}

/** Splits text the admin typed into paragraphs at blank lines. */
export function splitIntoParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== "");
}
