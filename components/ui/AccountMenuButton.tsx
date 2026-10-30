"use client";

import { LayoutDashboard, LogOut, Settings, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { signOutUser } from "@/lib/auth-actions";

type AccountMenuButtonProps = {
  name: string | null;
  email: string;
  isAdmin: boolean;
};

const menuItemClassName =
  "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-ink transition-colors hover:bg-sand focus-visible:bg-sand focus-visible:outline-none";

/** The signed-in person's initial; opens a short menu of where they can go. */
export function AccountMenuButton({ name, email, isAdmin }: AccountMenuButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const pathname = usePathname();
  const [openedOnPathname, setOpenedOnPathname] = useState(pathname);

  // Navigating closes the menu (adjusted during render, not in an effect).
  if (openedOnPathname !== pathname) {
    setOpenedOnPathname(pathname);
    setIsOpen(false);
  }

  // Close on a tap outside or Escape: listening to the document, an external system.
  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const displayName = name || email;
  const initial = (Array.from(displayName.trim())[0] ?? "?").toUpperCase();
  const links: { href: string; label: string; icon: LucideIcon }[] = [
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: Settings }] : []),
    { href: "/my-practice", label: "My practice", icon: LayoutDashboard },
    { href: "/my-practice/account", label: "Account", icon: UserRound },
  ];

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={`Your account, ${displayName}`}
        className="grid size-11 place-items-center rounded-full bg-saffron text-base font-semibold text-on-saffron ring-2 ring-transparent ring-offset-2 ring-offset-bg transition-shadow hover:ring-saffron-line focus-visible:outline-none focus-visible:ring-saffron aria-expanded:ring-saffron-line"
      >
        {initial}
      </button>

      {isOpen && (
        <div
          id={menuId}
          className="animate-menu absolute origin-top-right right-0 top-full z-50 mt-3 w-64 rounded-xl border border-line bg-surface p-2 shadow-[0_18px_40px_-20px_color-mix(in_srgb,var(--color-ink)_45%,transparent)]"
        >
          <div className="border-b border-line px-3 pb-3 pt-2">
            <p className="truncate font-semibold text-ink">{name || "Signed in"}</p>
            <p className="truncate text-sm text-faint">{email}</p>
          </div>
          <ul className="py-2">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <li key={link.href}>
                  <Link href={link.href} onClick={() => setIsOpen(false)} className={menuItemClassName}>
                    <Icon size={17} className="text-muted" aria-hidden />
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <form action={signOutUser} className="border-t border-line pt-2">
            <button type="submit" className={menuItemClassName}>
              <LogOut size={17} className="text-muted" aria-hidden />
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
