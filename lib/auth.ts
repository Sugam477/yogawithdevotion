import NextAuth, { CredentialsSignin } from "next-auth";
import type { Provider } from "next-auth/providers";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { authConfig } from "@/lib/auth.config";
import { env, isGoogleSignInEnabled } from "@/lib/env";
import { isPasswordCorrect } from "@/lib/password";
import { consumeRateLimit, getClientIpAddress, rateLimitRules } from "@/lib/rate-limit";
import {
  findOrCreateUserFromGoogle,
  getUserCredentialsByEmail,
} from "@/lib/queries/users";
import { signInSchema } from "@/lib/validations/auth";

/** Thrown by authorize() so the sign-in form can say "too many attempts" rather than "wrong password". */
export class SignInRateLimitedError extends CredentialsSignin {
  static readonly errorCode = "rate_limited";
  code = SignInRateLimitedError.errorCode;
}

const credentialsProvider = Credentials({
  credentials: {
    email: { type: "email" },
    password: { type: "password" },
  },
  // Limited here, not in the form's action, because Auth.js also accepts
  // credentials posted straight to /api/auth/callback/credentials.
  async authorize(rawCredentials, request) {
    const parsedCredentials = signInSchema.safeParse(rawCredentials);
    if (!parsedCredentials.success) return null;

    const { email, password } = parsedCredentials.data;
    const [emailLimit, ipAddressLimit] = await Promise.all([
      consumeRateLimit(rateLimitRules.signInPerEmail, email),
      consumeRateLimit(rateLimitRules.signInPerIpAddress, getClientIpAddress(request.headers)),
    ]);
    if (!emailLimit.isAllowed || !ipAddressLimit.isAllowed) throw new SignInRateLimitedError();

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
    Google({
      clientId: env.AUTH_GOOGLE_ID,
      clientSecret: env.AUTH_GOOGLE_SECRET,
      // Always show Google's account chooser, so a browser already signed in to
      // Google (often the teacher's own) is never used without asking.
      authorization: { params: { prompt: "select_account" } },
      // Unset everywhere but the QA audit, which signs in through a stand-in Google.
      ...(env.AUTH_GOOGLE_ISSUER && { issuer: env.AUTH_GOOGLE_ISSUER }),
    }),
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
      // Stamped once, at sign-in. Not the JWT's own `iat`, which is renewed every
      // time the cookie is refreshed and so can't tell an old session from a new one.
      if (account) token.signedInAt = Date.now();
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
