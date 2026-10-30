import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthFormMessage } from "@/app/(marketing)/(auth)/_components/AuthFormMessage";
import { AuthHeading } from "@/app/(marketing)/(auth)/_components/AuthHeading";
import { GoogleSignInButton } from "@/app/(marketing)/(auth)/_components/GoogleSignInButton";
import { SignInForm } from "@/app/(marketing)/(auth)/_components/SignInForm";
import { Card } from "@/components/ui/Card";
import { isGoogleSignInEnabled } from "@/lib/env";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to continue your practice with YogaWithDevotion.",
  alternates: { canonical: "/sign-in" },
};

/**
 * What to say when Auth.js sends someone back with ?error=. Only these fixed
 * messages are shown — never the parameter itself, which anyone can type.
 */
function getSignInErrorMessage(errorCode: string | string[] | undefined): string | undefined {
  if (errorCode === undefined) return undefined;
  if (errorCode === "AccessDenied") {
    return "Google couldn't confirm that email address, so you weren't signed in. Try another Google account, or sign in with your email.";
  }
  if (errorCode === "CredentialsSignin") return "That email and password don't match. Check them and try again.";
  return "Signing in with Google didn't finish. Try again, or sign in with your email and password.";
}

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <>
      <AuthHeading
        eyebrow="Welcome back"
        title="Sign in"
        description="Return to your courses and pick up where you left off."
      />
      <Card className="flex flex-col gap-6">
        {isGoogleSignInEnabled && (
          <>
            <GoogleSignInButton />
            <p className="text-center text-sm text-faint">or with your email</p>
          </>
        )}
        {/* The plain form is the static shell; the version that knows where to
            send the user afterwards streams in once the URL is read. */}
        <Suspense fallback={<SignInForm />}>
          <SignInFormWithCallback searchParams={searchParams} />
        </Suspense>
        <Link
          href="/forgot-password"
          className="self-center text-sm font-semibold text-saffron-ink underline-offset-4 hover:underline"
        >
          Forgot your password?
        </Link>
      </Card>
      <p className="mt-6 text-center text-sm text-muted">
        New here?{" "}
        <Link href="/create-account" className="font-semibold text-saffron-ink underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}

async function SignInFormWithCallback({
  searchParams,
}: Pick<PageProps<"/sign-in">, "searchParams">) {
  const { callbackUrl, passwordReset, error } = await searchParams;
  return (
    <>
      <AuthFormMessage message={getSignInErrorMessage(error)} />
      {passwordReset === "done" && (
        <p role="status" className="rounded-lg border border-line bg-green-soft px-4 py-3 text-sm text-green-ink">
          Your password is changed. Sign in with the new one.
        </p>
      )}
      <SignInForm callbackUrl={typeof callbackUrl === "string" ? callbackUrl : undefined} />
    </>
  );
}
