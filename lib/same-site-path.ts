// Any origin will do: only whether the path stays on it matters.
const PLACEHOLDER_ORIGIN = "http://same-site.invalid";

/**
 * Whether a path stays on this site. "//evil.com" is a protocol-relative URL to
 * another site, and browsers read "/\evil.com" (or one with a tab in it) the
 * same way, so the path is parsed as a browser would and must keep our origin.
 */
export function isSameSitePath(path: string): boolean {
  if (!path.startsWith("/")) return false;
  try {
    return new URL(path, PLACEHOLDER_ORIGIN).origin === PLACEHOLDER_ORIGIN;
  } catch {
    return false;
  }
}
