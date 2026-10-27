"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getButtonClassName } from "@/components/ui/Button";
import type { NavigationLink } from "@/lib/content/navigation";

type MobileNavigationProps = {
  links: NavigationLink[];
  callToAction: NavigationLink;
};

export function MobileNavigation({ links, callToAction }: MobileNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);

  function handleLinkClick() {
    setIsOpen(false);
  }

  return (
    <div className="xl:hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        className="grid size-11 place-items-center rounded-full border border-line text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
      >
        {isOpen ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
      </button>

      {isOpen && (
        <nav
          id="mobile-navigation"
          className="animate-rise absolute inset-x-0 top-full border-b border-line bg-bg px-5 pb-8 pt-4"
        >
          <ul className="divide-y divide-line">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={handleLinkClick}
                  className="block py-4 font-display text-2xl text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={callToAction.href}
            onClick={handleLinkClick}
            className={getButtonClassName("primary", "mt-6 w-full")}
          >
            {callToAction.label}
          </Link>
        </nav>
      )}
    </div>
  );
}
