/** The id every layout gives its <main>, so the skip link has somewhere to land. */
export const MAIN_CONTENT_ID = "main-content";

/**
 * The first thing a keyboard user reaches: jumps past the header straight to
 * the page (WCAG 2.4.1). Hidden until it has focus.
 */
export function SkipLink() {
  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      // Padding goes on with focus: not-sr-only resets it, so plain px/py would be lost.
      className="sr-only rounded-full bg-saffron font-bold text-on-saffron shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:px-5 focus:py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
    >
      Skip to content
    </a>
  );
}
