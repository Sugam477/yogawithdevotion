type ClassNameValue = string | false | null | undefined;

/**
 * Joins Tailwind class names, skipping falsy values so conditional classes
 * read cleanly: joinClassNames("base", isActive && "text-ink", className).
 */
export function joinClassNames(...classNames: ClassNameValue[]): string {
  return classNames.filter(Boolean).join(" ");
}
