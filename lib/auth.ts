import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { authConfig } from "@/lib/auth.config";
import { env, isGoogleSignInEnabled } from "@/lib/env";
import { isPasswordCorrect } from "@/lib/password";
import {
  findOrCreateUserFromGoogle,
  getUserCredentialsByEmail,
} from "@/lib/queries/users";
import { signInSchema } from "@/lib/validations/auth";

const credentialsProvider = Credentials({
  credentials: {
    email: { type: "email" },
    password: { type: "password" },
  },
  async authorize(rawCredentials) {
    const parsedCredentials = signInSchema.safeParse(rawCredentials);
    if (!parsedCredentials.success) return null;

    const { email, password } = parsedCredentials.data;
    const user = await getUserCredentialsByEmail(email);
    // No hash means the account was created through Google.
    if (!user?.passwordHash) return null;
    if (!(await isPasswordCorrect(password, user.passwordHash))) return null;

    return { id: user.id, email: user.email, name: user.name };
  },
});

const providers: Provider[] = [credentialsProvider];

if (isGoogleSignInEnabled) {
  providers.push(
    Google({ clientId: env.AUTH_GOOGLE_ID, clientSecret: env.AUTH_GOOGLE_SECRET }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers,
  callbacks: {
    ...authConfig.callbacks,
    signIn({ account, profile }) {
      // An unverified Google email could belong to someone else, and would
      // otherwise be linked to the account that really owns that address.
      if (account?.provider === "google") return profile?.email_verified === true;
      return true;
    },
    async jwt({ token, account, profile }) {
      // Runs with `account` only at the moment of sign-in. For Google, swap
      // Google's subject ID for our own user ID so every session holds the same thing.
      if (account?.provider === "google" && profile?.email) {
        const user = await findOrCreateUserFromGoogle({
          email: profile.email.toLowerCase(),
          name: profile.name ?? null,
        });
        token.sub = user.id;
      }
      return token;
    },
  },
});
