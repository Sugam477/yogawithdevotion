import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading } from "@/app/(marketing)/(auth)/_components/AuthHeading";
import { ForgotPasswordForm } from "@/app/(marketing)/(auth)/_components/ForgotPasswordForm";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Forgot password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading
        eyebrow="Forgot password"
        title="Reset your password"
        description="Enter the email you signed up with and we'll send you a link to set a new password."
      />
      <Card>
        <ForgotPasswordForm />
      </Card>
      <p className="mt-6 text-center text-sm text-muted">
        Remembered it?{" "}
        <Link href="/sign-in" className="font-semibold text-saffron-ink underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
