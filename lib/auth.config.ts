import type { NextAuthConfig } from "next-auth";

/**
 * The part of the Auth.js config that never touches the database, so proxy.ts
 * can decode the session cookie without loading Prisma. Providers and the
 * callbacks that need the database live in lib/auth.ts.
 */
export const authConfig = {
  pages: {
    signIn: "/sign-in",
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
      return session;
    },
  },
} satisfies NextAuthConfig;
