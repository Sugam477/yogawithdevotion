import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

/**
 * Sends signed-out visitors to sign-in before a protected page starts
 * rendering. This is a convenience redirect, not security: it never sees the
 * user's role. Every protected layout, page and action checks again through
 * lib/entitlements.ts.
 */
export const proxy = auth((request) => {
  if (request.auth?.user) return NextResponse.next();

  const signInUrl = new URL("/sign-in", request.nextUrl.origin);
  signInUrl.searchParams.set(
    "callbackUrl",
    request.nextUrl.pathname + request.nextUrl.search,
  );
  return NextResponse.redirect(signInUrl);
});

export const config = {
  matcher: ["/my-practice/:path*", "/admin/:path*"],
};
