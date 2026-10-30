"use client";

import { UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getAuthPageHref } from "@/lib/auth-links";

/** The header's sign-in icon; after signing in, the visitor comes back to this page. */
export function SignInLink() {
  const pathname = usePathname();

  return (
    <Link href={getAuthPageHref("/sign-in", pathname)} aria-label="Sign in" title="Sign in" className="icon-button">
      <UserRound size={18} aria-hidden />
    </Link>
  );
}
