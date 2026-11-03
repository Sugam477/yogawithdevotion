/*
 * The light formatting the admin types in a blog post, read into blocks the
 * page renders as React elements — never as raw HTML, so nothing typed can
 * inject markup or scripts.
 *
 *   ## A heading         - a list item        **bold**        [a link](/courses)
 *
 * Paragraphs are separated by a blank line.
 */

import { isSameSitePath } from "@/lib/same-site-path";

export type InlinePart =
  | { kind: "text"; text: string }
  | { kind: "bold"; text: string }
  | { kind: "link"; text: string; href: string };

export type ArticleBlock =
  | { kind: "heading"; parts: InlinePart[] }
  | { kind: "paragraph"; parts: InlinePart[] }
  | { kind: "list"; items: InlinePart[][] };

const WORDS_READ_PER_MINUTE = 200;
const INLINE_PATTERN = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Links stay on this site or go to a secure one: no javascript: or data: URLs, no "/\evil.com". */
function isSafeHref(href: string): boolean {
  return isSameSitePath(href) || href.startsWith("https://");
}

export function parseInlineParts(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_PATTERN)) {
    if (match.index > lastIndex) parts.push({ kind: "text", text: text.slice(lastIndex, match.index) });
    const [wholeMatch, boldText, linkText, href] = match;
    if (boldText !== undefined) {
      parts.push({ kind: "bold", text: boldText });
    } else if (isSafeHref(href)) {
      parts.push({ kind: "link", text: linkText, href });
    } else {
      parts.push({ kind: "text", text: wholeMatch });
    }
    lastIndex = match.index + wholeMatch.length;
  }

  if (lastIndex < text.length) parts.push({ kind: "text", text: text.slice(lastIndex) });
  return parts;
}

export function parseArticleBody(body: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];

  for (const chunk of body.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    const lines = chunk.split("\n").map((line) => line.trim()).filter((line) => line !== "");
    let paragraphLines: string[] = [];
    let listItems: InlinePart[][] = [];

    const flushParagraph = () => {
      if (paragraphLines.length > 0) blocks.push({ kind: "paragraph", parts: parseInlineParts(paragraphLines.join(" ")) });
      paragraphLines = [];
    };
    const flushList = () => {
      if (listItems.length > 0) blocks.push({ kind: "list", items: listItems });
      listItems = [];
    };

    for (const line of lines) {
      if (line.startsWith("## ")) {
        flushParagraph();
        flushList();
        blocks.push({ kind: "heading", parts: parseInlineParts(line.slice(3).trim()) });
      } else if (/^[-*] /.test(line)) {
        flushParagraph();
        listItems.push(parseInlineParts(line.slice(2).trim()));
      } else {
        flushList();
        paragraphLines.push(line);
      }
    }
    flushParagraph();
    flushList();
  }

  return blocks;
}

/** "5 min read", from the word count. */
export function getReadingMinutes(body: string): number {
  const wordCount = body.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(wordCount / WORDS_READ_PER_MINUTE));
}
