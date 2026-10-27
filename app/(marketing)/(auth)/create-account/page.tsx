import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading } from "@/app/(marketing)/(auth)/_components/AuthHeading";
import { CreateAccountForm } from "@/app/(marketing)/(auth)/_components/CreateAccountForm";
import { GoogleSignInButton } from "@/app/(marketing)/(auth)/_components/GoogleSignInButton";
import { Card } from "@/components/ui/Card";
import { isGoogleSignInEnabled } from "@/lib/env";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a YogaWithDevotion account to keep your courses and progress in one place.",
  alternates: { canonical: "/create-account" },
};

export default function CreateAccountPage() {
  return (
    <>
      <AuthHeading
        eyebrow="Begin"
        title="Create your account"
        description="One account keeps your courses, progress and bookings together."
      />
      <Card className="flex flex-col gap-6">
        {isGoogleSignInEnabled && (
          <>
            <GoogleSignInButton />
            <p className="text-center text-sm text-faint">or with your email</p>
          </>
        )}
        <CreateAccountForm />
      </Card>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-saffron-ink underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
