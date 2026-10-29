"use client";

import type { MouseEvent, ReactNode } from "react";

type SectionScrollLinkProps = {
  /** The id of a section on the same page. */
  sectionId: string;
  className?: string;
  children: ReactNode;
};

/**
 * Scrolls to a section on the same page without putting "#section" in the
 * address bar, and works every time — a plain hash link does nothing when the
 * address already ends in that hash. Without JavaScript it is an ordinary anchor.
 */
export function SectionScrollLink({ sectionId, className, children }: SectionScrollLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    event.preventDefault();
    section.scrollIntoView();
  }

  return (
    <a href={`#${sectionId}`} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
