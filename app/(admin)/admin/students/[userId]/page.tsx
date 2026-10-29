import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { StudentContactLinks } from "@/components/admin/StudentContactLinks";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import type { PurchaseStatus } from "@/generated/prisma/enums";
import { formatDate } from "@/lib/dates";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { formatInr, formatUsd } from "@/lib/money";
import { getStudentForAdmin } from "@/lib/queries/users";
import { recordIdSchema } from "@/lib/validations/course";

export const metadata: Metadata = { title: "Student" };

const purchaseStatusDisplay: Record<PurchaseStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: "Pending", tone: "neutral" },
  COMPLETED: { label: "Paid", tone: "success" },
  FAILED: { label: "Failed", tone: "neutral" },
  REFUNDED: { label: "Refunded", tone: "neutral" },
};

const providerLabels = { RAZORPAY: "Razorpay", STRIPE: "Stripe" } as const;

export default async function AdminStudentPage({ params }: PageProps<"/admin/students/[userId]">) {
  await requireAdminOrRedirect();
  const parsedUserId = recordIdSchema.safeParse((await params).userId);
  if (!parsedUserId.success) notFound();
  const student = await getStudentForAdmin(parsedUserId.data);
  if (!student) notFound();

  return (
    <>
      <Link href="/admin/students" className="mb-6 inline-block text-sm font-semibold text-saffron-ink">
        ← All students
      </Link>
      <AdminPageHeading
        title={student.name || student.email}
        description={`Joined ${formatDate(student.createdAt)}.`}
      />

      <div className="mb-6">
        <StudentContactLinks name={student.name} email={student.email} whatsapp={student.whatsapp} />
      </div>

      <dl className="mb-12 grid gap-4 rounded-xl border border-line bg-surface p-6 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-faint">Email</dt>
          <dd className="mt-1 break-all">
            <a href={`mailto:${student.email}`} className="font-semibold text-ink hover:text-saffron-ink">
              {student.email}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-faint">WhatsApp</dt>
          <dd className="mt-1 text-ink">{student.whatsapp ? `+${student.whatsapp}` : "Not given"}</dd>
        </div>
        <div>
          <dt className="text-sm text-faint">Account type</dt>
          <dd className="mt-1 text-ink">{student.role === "ADMIN" ? "Admin" : "Student"}</dd>
        </div>
      </dl>

      <section aria-labelledby="purchases-heading">
        <h2 id="purchases-heading" className="mb-6 text-xl font-semibold text-ink">
          Purchases
        </h2>
        {student.purchases.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
            Nothing bought yet.
          </p>
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {student.purchases.map((purchase) => {
              const status = purchaseStatusDisplay[purchase.status];
              const product = purchase.course
                ? { title: purchase.course.title, href: `/admin/courses/${purchase.course.id}` }
                : purchase.pdfProgram
                  ? { title: purchase.pdfProgram.title, href: `/admin/pdf-programs/${purchase.pdfProgram.id}` }
                  : purchase.sessionType
                  ? { title: purchase.sessionType.title, href: "/admin/sessions" }
                  : null;
              const amount =
                purchase.currency === "INR"
                  ? formatInr(purchase.amountInSmallestUnit)
                  : formatUsd(purchase.amountInSmallestUnit);
              return (
                <li key={purchase.id} className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    {product && (
                      <Link href={product.href} className="font-semibold text-ink hover:text-saffron-ink">
                        {product.title}
                      </Link>
                    )}
                    <p className="mt-1 text-sm text-muted">
                      {formatDate(purchase.createdAt)} · {providerLabels[purchase.provider]}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-ink">{amount}</span>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
