import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthHeading } from "@/app/(marketing)/(auth)/_components/AuthHeading";
import { CreateAccountForm } from "@/app/(marketing)/(auth)/_components/CreateAccountForm";
import { GoogleSignInButton } from "@/app/(marketing)/(auth)/_components/GoogleSignInButton";
import { Card } from "@/components/ui/Card";
import { getAuthPageHref } from "@/lib/auth-links";
import { redirectIfSignedIn } from "@/lib/entitlements";
import { isGoogleSignInEnabled } from "@/lib/env";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a YogaWithDevotion account to keep your courses and progress in one place.",
  alternates: { canonical: "/create-account" },
};

export default function CreateAccountPage({ searchParams }: PageProps<"/create-account">) {
  return (
    <>
      <AuthHeading
        eyebrow="Begin"
        title="Create your account"
        description="One account keeps your courses, progress and bookings together."
      />
      {/* The plain version is the static shell; the one that knows where to
          send the new student afterwards streams in once the URL is read. */}
      <Suspense fallback={<CreateAccountOptions />}>
        <CreateAccountOptionsForRequest searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function CreateAccountOptions({ callbackUrl }: { callbackUrl?: string }) {
  return (
    <>
      <Card className="flex flex-col gap-6">
        {isGoogleSignInEnabled && (
          <>
            <GoogleSignInButton callbackUrl={callbackUrl} />
            <p className="text-center text-sm text-faint">or with your email</p>
          </>
        )}
        <CreateAccountForm callbackUrl={callbackUrl} />
      </Card>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={getAuthPageHref("/sign-in", callbackUrl)}
          className="font-semibold text-saffron-ink underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}

async function CreateAccountOptionsForRequest({ searchParams }: Pick<PageProps<"/create-account">, "searchParams">) {
  const { callbackUrl } = await searchParams;
  const requestedCallbackUrl = typeof callbackUrl === "string" ? callbackUrl : undefined;
  await redirectIfSignedIn(requestedCallbackUrl);

  return <CreateAccountOptions callbackUrl={requestedCallbackUrl} />;
}
