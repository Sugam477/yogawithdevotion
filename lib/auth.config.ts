import type { NextAuthConfig } from "next-auth";

declare module "next-auth" {
  interface Session {
    /** When this session signed in, in milliseconds. Compared with the user's passwordChangedAt. */
    signedInAt?: number;
  }
}

/**
 * The part of the Auth.js config that never touches the database, so proxy.ts
 * can decode the session cookie without loading Prisma. Providers and the
 * callbacks that need the database live in lib/auth.ts.
 */
export const authConfig = {
  pages: {
    signIn: "/sign-in",
    // A cancelled or failed Google sign-in comes back to our page with ?error=,
    // not to Auth.js's own unbranded "server configuration" page.
    error: "/sign-in",
  },
  // Credentials sign-in requires JWT sessions. The token holds only the user
  // ID; role is read from the database on every request (lib/entitlements.ts).
  session: { strategy: "jwt" },
  // Trust the Host header to build callback URLs. Safe because the app only
  // runs on localhost or behind Vercel, which sets the header itself.
  trustHost: true,
  providers: [],
  callbacks: {
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      if (typeof token.signedInAt === "number") session.signedInAt = token.signedInAt;
      return session;
    },
  },
} satisfies NextAuthConfig;
