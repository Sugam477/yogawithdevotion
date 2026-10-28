import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { SessionTypeForm } from "@/components/admin/sessions/SessionTypeForm";
import { toSessionTypeFormValues } from "@/components/admin/sessions/session-type-form-values";
import { ActionButton } from "@/components/ui/ActionButton";
import { Badge } from "@/components/ui/Badge";
import { calUsername, getCalProfileUrlForDisplay } from "@/lib/booking";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getSessionTypeForAdmin } from "@/lib/queries/session-types";
import { deleteSessionTypeAction, setSessionTypePublishedAction } from "@/lib/session-type-actions";
import { recordIdSchema } from "@/lib/validations/course";

export const metadata: Metadata = { title: "Edit session" };

export default async function EditSessionTypePage({ params }: PageProps<"/admin/sessions/[sessionTypeId]">) {
  await requireAdminOrRedirect();
  const parsedSessionTypeId = recordIdSchema.safeParse((await params).sessionTypeId);
  if (!parsedSessionTypeId.success) notFound();
  const sessionType = await getSessionTypeForAdmin(parsedSessionTypeId.data);
  if (!sessionType) notFound();

  return (
    <>
      <Link href="/admin/sessions" className="mb-6 inline-block text-sm font-semibold text-saffron-ink">
        ← All sessions
      </Link>
      <AdminPageHeading
        title={sessionType.title}
        description={
          sessionType.isPublished
            ? "Published — visitors can pay for and book this session."
            : "Draft — only you can see this session."
        }
        viewOnSiteHref={sessionType.isPublished ? "/#book" : undefined}
      />

      <div className="mb-12 flex flex-wrap items-start gap-3">
        <Badge tone={sessionType.isPublished ? "success" : "neutral"} className="mt-3">
          {sessionType.isPublished ? "Published" : "Draft"}
        </Badge>
        <ActionButton
          action={setSessionTypePublishedAction.bind(null, sessionType.id, !sessionType.isPublished)}
          variant={sessionType.isPublished ? "outline" : "secondary"}
        >
          {sessionType.isPublished ? "Unpublish" : "Publish"}
        </ActionButton>
      </div>

      <section aria-labelledby="session-details-heading" className="mb-16">
        <h2 id="session-details-heading" className="mb-6 text-xl font-semibold text-ink">
          Details
        </h2>
        <SessionTypeForm
          sessionTypeId={sessionType.id}
          initialValues={toSessionTypeFormValues(sessionType)}
          calProfileUrl={calUsername ? getCalProfileUrlForDisplay(calUsername) : null}
        />
      </section>

      <section aria-labelledby="danger-heading" className="rounded-xl border border-danger/40 p-6">
        <h2 id="danger-heading" className="text-lg font-semibold text-ink">
          Delete this session
        </h2>
        <p className="mb-5 mt-2 max-w-prose text-sm text-muted">
          Removes it for good. To stop selling it but keep its history, unpublish it instead.
        </p>
        <ActionButton
          action={deleteSessionTypeAction.bind(null, sessionType.id)}
          confirmMessage={`Delete “${sessionType.title}”? This can't be undone.`}
        >
          Delete session
        </ActionButton>
      </section>
    </>
  );
}
