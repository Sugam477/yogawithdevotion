import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChangePasswordForm } from "@/components/student/ChangePasswordForm";
import { ProfileForm } from "@/components/student/ProfileForm";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PageLoading } from "@/components/ui/loading/PageLoading";
import { requireSignedInUserOrRedirect, STUDENT_HOME_PATH } from "@/lib/entitlements";
import { getAccountDetails } from "@/lib/queries/users";

export const metadata: Metadata = { title: "Account" };

/** Reading the account is request-time work: its own boundary keeps navigation here instant. */
export default function AccountPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <AccountContent />
    </Suspense>
  );
}

async function AccountContent() {
  const user = await requireSignedInUserOrRedirect();
  const account = await getAccountDetails(user.id);
  // The session outlived the account (deleted meanwhile): treat as signed out.
  if (!account) return null;

  return (
    <Container className="py-12 md:py-16">
      <Link
        href={STUDENT_HOME_PATH}
        className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-saffron-ink"
      >
        <ArrowLeft size={16} aria-hidden /> My practice
      </Link>
      <Eyebrow className="mb-3">Account</Eyebrow>
      <h1 className="font-display text-4xl text-ink md:text-5xl">Your details</h1>

      <div className="mt-10 grid max-w-xl gap-8">
        <Card>
          <h2 className="mb-6 text-lg font-bold text-ink">Profile</h2>
          <ProfileForm
            email={account.email}
            initialValues={{ name: account.name ?? "", whatsapp: account.whatsapp ?? "" }}
          />
        </Card>

        <Card>
          <h2 className="mb-6 text-lg font-bold text-ink">Password</h2>
          {account.hasPassword ? (
            <ChangePasswordForm />
          ) : (
            <p className="text-muted">You sign in with Google, so there&apos;s no password to change.</p>
          )}
        </Card>
      </div>
    </Container>
  );
}
