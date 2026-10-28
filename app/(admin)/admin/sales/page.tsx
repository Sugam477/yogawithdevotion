import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { Currency, PurchaseStatus } from "@/generated/prisma/enums";
import { formatDate, getStartOfCurrentMonth } from "@/lib/dates";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { formatInr, formatUsd } from "@/lib/money";
import { getSalesForAdmin, getSalesTotals } from "@/lib/queries/purchases";

export const metadata: Metadata = { title: "Sales" };

const pageNumberSchema = z.coerce.number().int().min(1).catch(1);

const purchaseStatusDisplay: Record<PurchaseStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: "Pending", tone: "neutral" },
  COMPLETED: { label: "Paid", tone: "success" },
  FAILED: { label: "Failed", tone: "neutral" },
  REFUNDED: { label: "Refunded", tone: "neutral" },
};

function formatAmount(amountInSmallestUnit: number, currency: Currency): string {
  return currency === "INR" ? formatInr(amountInSmallestUnit) : formatUsd(amountInSmallestUnit);
}

type SalesTotal = Awaited<ReturnType<typeof getSalesTotals>>[number];

function SalesTotalCard({ label, totals }: { label: string; totals: SalesTotal[] }) {
  const saleCount = totals.reduce((count, total) => count + total.saleCount, 0);
  return (
    <Card>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl text-ink">
        {totals.length === 0
          ? formatInr(0)
          : totals.map((total) => formatAmount(total.amountInSmallestUnit, total.currency)).join(" · ")}
      </p>
      <p className="mt-1 text-sm text-faint">{saleCount === 1 ? "1 sale" : `${saleCount} sales`}</p>
    </Card>
  );
}

export default async function AdminSalesPage({ searchParams }: PageProps<"/admin/sales">) {
  await requireAdminOrRedirect();
  const pageNumber = pageNumberSchema.parse((await searchParams).page);
  const [{ purchases, totalPurchaseCount, pageCount }, monthTotals, allTimeTotals] = await Promise.all([
    getSalesForAdmin(pageNumber),
    getSalesTotals(getStartOfCurrentMonth()),
    getSalesTotals(),
  ]);

  return (
    <>
      <AdminPageHeading
        title="Sales"
        description="Every course, PDF program and session bought through the website, newest first."
      />

      <div className="mb-10 grid gap-4 sm:grid-cols-2">
        <SalesTotalCard label="This month" totals={monthTotals} />
        <SalesTotalCard label="All time" totals={allTimeTotals} />
      </div>

      {totalPurchaseCount === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
          No sales yet. They appear here the moment a payment is confirmed.
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {purchases.map((purchase) => {
            const status = purchaseStatusDisplay[purchase.status];
            const product = purchase.course
              ? { title: purchase.course.title, href: `/admin/courses/${purchase.course.id}` }
              : purchase.pdfProgram
                ? { title: purchase.pdfProgram.title, href: `/admin/pdf-programs/${purchase.pdfProgram.id}` }
                : purchase.sessionType
                  ? { title: purchase.sessionType.title, href: "/admin/sessions" }
                  : null;
            return (
              <li key={purchase.id} className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  {product && (
                    <Link href={product.href} className="font-semibold text-ink hover:text-saffron-ink">
                      {product.title}
                    </Link>
                  )}
                  <p className="mt-1 break-all text-sm text-muted">
                    <Link href={`/admin/students/${purchase.user.id}`} className="hover:text-ink">
                      {purchase.user.name || purchase.user.email}
                    </Link>{" "}
                    · {formatDate(purchase.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-ink">
                    {formatAmount(purchase.amountInSmallestUnit, purchase.currency)}
                  </span>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {pageCount > 1 && (
        <nav aria-label="Sales pages" className="mt-6 flex items-center justify-between text-sm">
          {pageNumber > 1 ? (
            <Link href={`/admin/sales?page=${pageNumber - 1}`} className="font-semibold text-saffron-ink">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Page {pageNumber} of {pageCount}
          </span>
          {pageNumber < pageCount ? (
            <Link href={`/admin/sales?page=${pageNumber + 1}`} className="font-semibold text-saffron-ink">
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
