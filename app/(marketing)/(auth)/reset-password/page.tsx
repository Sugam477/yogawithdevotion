import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthHeading } from "@/app/(marketing)/(auth)/_components/AuthHeading";
import { ResetPasswordForm } from "@/app/(marketing)/(auth)/_components/ResetPasswordForm";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageLoading } from "@/components/ui/loading/PageLoading";
import { isPasswordResetLinkValid } from "@/lib/password-reset-tokens";

export const metadata: Metadata = {
  title: "Set a new password",
  robots: { index: false, follow: false },
  // The token is in the URL; never pass it on to another site.
  referrer: "no-referrer",
};

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <>
      <AuthHeading
        eyebrow="Forgot password"
        title="Set a new password"
        description="Choose a new password for your account."
      />
      <Suspense fallback={<PageLoading />}>
        <ResetPasswordContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ResetPasswordContent({ searchParams }: Pick<PageProps<"/reset-password">, "searchParams">) {
  const { token } = await searchParams;
  const isValidLink = typeof token === "string" && (await isPasswordResetLinkValid(token));

  if (!isValidLink) {
    return (
      <Card className="flex flex-col gap-5">
        <p className="text-ink">This link has expired or was already used. Reset links work once, for 30 minutes.</p>
        <ButtonLink href="/forgot-password" className="w-full">
          Send a new link
        </ButtonLink>
        <Link href="/sign-in" className="text-center text-sm font-semibold text-saffron-ink">
          Back to sign in
        </Link>
      </Card>
    );
  }

  return (
    <Card>
      <ResetPasswordForm token={token} />
    </Card>
  );
}
