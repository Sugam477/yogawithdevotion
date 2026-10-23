import { ChevronDown, ChevronUp, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { ActionButton } from "@/components/admin/ActionButton";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { formatInr, formatUsd } from "@/lib/money";
import { movePdfProgramAction } from "@/lib/pdf-program-actions";
import { getPdfProgramsForAdmin } from "@/lib/queries/pdf-programs";

export const metadata: Metadata = { title: "PDF programs" };

const pageNumberSchema = z.coerce.number().int().min(1).catch(1);

export default async function AdminPdfProgramsPage({ searchParams }: PageProps<"/admin/pdf-programs">) {
  await requireAdminOrRedirect();
  const pageNumber = pageNumberSchema.parse((await searchParams).page);
  const { pdfPrograms, totalPdfProgramCount, pageCount } = await getPdfProgramsForAdmin(pageNumber);

  return (
    <>
      <AdminPageHeading
        title="PDF programs"
        description="Guides students download and keep. Drafts are only visible here."
        viewOnSiteHref="/pdf-programs"
      />
      <ButtonLink href="/admin/pdf-programs/new" className="mb-8">
        <Plus size={18} aria-hidden /> New PDF program
      </ButtonLink>

      {totalPdfProgramCount === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
          No PDF programs yet. Create one, upload its PDF, then publish it.
        </p>
      ) : (
        <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {pdfPrograms.map((pdfProgram, index) => (
            <li
              key={pdfProgram.id}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/pdf-programs/${pdfProgram.id}`}
                    className="text-lg font-semibold text-ink hover:text-saffron-ink"
                  >
                    {pdfProgram.title}
                  </Link>
                  <Badge tone={pdfProgram.isPublished ? "success" : "neutral"}>
                    {pdfProgram.isPublished ? "Published" : "Draft"}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {formatInr(pdfProgram.priceInPaise)} · {formatUsd(pdfProgram.priceInCents)} ·{" "}
                  {pdfProgram.fileStorageKey ? "PDF attached" : "No PDF yet"}
                </p>
              </div>
              <div className="flex gap-2">
                <ActionButton
                  action={movePdfProgramAction.bind(null, pdfProgram.id, "up")}
                  ariaLabel={`Move ${pdfProgram.title} up`}
                  className={index === 0 && pageNumber === 1 ? "invisible" : undefined}
                >
                  <ChevronUp size={18} aria-hidden />
                </ActionButton>
                <ActionButton
                  action={movePdfProgramAction.bind(null, pdfProgram.id, "down")}
                  ariaLabel={`Move ${pdfProgram.title} down`}
                  className={
                    index === pdfPrograms.length - 1 && pageNumber === pageCount ? "invisible" : undefined
                  }
                >
                  <ChevronDown size={18} aria-hidden />
                </ActionButton>
              </div>
            </li>
          ))}
        </ol>
      )}

      {pageCount > 1 && (
        <nav aria-label="PDF program pages" className="mt-6 flex items-center justify-between text-sm">
          {pageNumber > 1 ? (
            <Link href={`/admin/pdf-programs?page=${pageNumber - 1}`} className="font-semibold text-saffron-ink">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Page {pageNumber} of {pageCount}
          </span>
          {pageNumber < pageCount ? (
            <Link href={`/admin/pdf-programs?page=${pageNumber + 1}`} className="font-semibold text-saffron-ink">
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
