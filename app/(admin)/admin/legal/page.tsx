import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { LEGAL_DOCUMENTS, LEGAL_DOCUMENT_NAMES } from "@/lib/content/legal-documents";
import { requireAdminOrRedirect } from "@/lib/entitlements";

export const metadata: Metadata = { title: "Legal pages" };

export default async function AdminLegalPagesPage() {
  await requireAdminOrRedirect();

  return (
    <>
      <AdminPageHeading
        title="Legal pages"
        description="Privacy, terms and refunds. Razorpay checks these exist before it allows live payments."
      />
      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {LEGAL_DOCUMENT_NAMES.map((documentName) => (
          <li key={documentName}>
            <Link
              href={`/admin/legal/${documentName}`}
              className="flex min-h-14 items-center justify-between gap-4 p-5 font-semibold text-ink hover:text-saffron-ink"
            >
              {LEGAL_DOCUMENTS[documentName].title}
              <ArrowRight size={18} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
