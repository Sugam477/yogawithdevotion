import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { SessionTypeForm } from "@/components/admin/sessions/SessionTypeForm";
import { emptySessionTypeFormValues } from "@/components/admin/sessions/session-type-form-values";
import { calUsername, getCalProfileUrlForDisplay } from "@/lib/booking";
import { requireAdminOrRedirect } from "@/lib/entitlements";

export const metadata: Metadata = { title: "New session" };

export default async function NewSessionTypePage() {
  await requireAdminOrRedirect();

  return (
    <>
      <Link href="/admin/sessions" className="mb-6 inline-block text-sm font-semibold text-saffron-ink">
        ← All sessions
      </Link>
      <AdminPageHeading
        title="New session"
        description="It starts as a draft. First create a hidden event for it in Cal.com, then link it here and publish."
      />
      <SessionTypeForm
        sessionTypeId={null}
        initialValues={emptySessionTypeFormValues}
        calProfileUrl={calUsername ? getCalProfileUrlForDisplay(calUsername) : null}
      />
    </>
  );
}
