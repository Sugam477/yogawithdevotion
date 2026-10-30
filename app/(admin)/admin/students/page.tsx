import { Download, Search } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { z } from "zod";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { StudentContactLinks } from "@/components/admin/StudentContactLinks";
import { Badge } from "@/components/ui/Badge";
import { getButtonClassName } from "@/components/ui/Button";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { joinClassNames } from "@/lib/class-names";
import { formatDate } from "@/lib/dates";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getStudentsForAdmin, type StudentFilter } from "@/lib/queries/users";
import { studentFilterSchema, studentSearchTextSchema } from "@/lib/validations/student";

export const metadata: Metadata = { title: "Students" };

const pageNumberSchema = z.coerce.number().int().min(1).catch(1);

const filterLabels: Record<StudentFilter, string> = {
  all: "Everyone",
  "not-bought": "Not bought yet",
  buyers: "Bought something",
};

function getStudentsQuery(searchText: string, studentFilter: StudentFilter, pageNumber: number) {
  const searchParams = new URLSearchParams();
  if (searchText) searchParams.set("search", searchText);
  if (studentFilter !== "all") searchParams.set("filter", studentFilter);
  if (pageNumber > 1) searchParams.set("page", String(pageNumber));
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function getStudentsPageHref(searchText: string, studentFilter: StudentFilter, pageNumber: number) {
  return `/admin/students${getStudentsQuery(searchText, studentFilter, pageNumber)}`;
}

export default async function AdminStudentsPage({ searchParams }: PageProps<"/admin/students">) {
  await requireAdminOrRedirect();
  const resolvedSearchParams = await searchParams;
  const pageNumber = pageNumberSchema.parse(resolvedSearchParams.page);
  const searchText = studentSearchTextSchema.parse(resolvedSearchParams.search ?? "");
  const studentFilter = studentFilterSchema.parse(resolvedSearchParams.filter);
  const { students, totalStudentCount, pageCount } = await getStudentsForAdmin(pageNumber, searchText, studentFilter);

  return (
    <>
      <AdminPageHeading
        title="Students"
        description="Everyone with an account, newest first: their contact details and what they've bought."
      />

      <nav aria-label="Which students" className="mb-6 flex flex-wrap gap-2">
        {(Object.keys(filterLabels) as StudentFilter[]).map((filterOption) => (
          <Link
            key={filterOption}
            href={getStudentsPageHref(searchText, filterOption, 1)}
            aria-current={studentFilter === filterOption ? "page" : undefined}
            className={joinClassNames(
              "flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron",
              studentFilter === filterOption
                ? "bg-saffron-soft text-saffron-ink"
                : "text-muted hover:bg-sand hover:text-ink",
            )}
          >
            {filterLabels[filterOption]}
          </Link>
        ))}
      </nav>

      {/* A GET form: the search lives in the URL, so it works without JavaScript and can be bookmarked.
          next/form navigates without a full reload and shows the button busy meanwhile. */}
      <Form action="/admin/students" className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end">
        {studentFilter !== "all" && <input type="hidden" name="filter" value={studentFilter} />}
        <TextField
          label="Search by name, email or WhatsApp"
          name="search"
          type="search"
          defaultValue={searchText}
          className="flex-1"
        />
        <SubmitButton variant="outline">
          <Search size={18} aria-hidden /> Search
        </SubmitButton>
      </Form>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          {totalStudentCount === 1 ? "1 account" : `${totalStudentCount} accounts`}
          {searchText && ` matching “${searchText}”`}
        </p>
        {totalStudentCount > 0 && (
          // A plain link, not next/link: the response is a file download, not a page.
          <a
            href={`/admin/students/export${getStudentsQuery(searchText, studentFilter, 1)}`}
            download
            className={getButtonClassName("outline", "text-sm")}
          >
            <Download size={18} aria-hidden /> Download contacts (CSV)
          </a>
        )}
      </div>

      {totalStudentCount === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
          {searchText || studentFilter !== "all" ? "No one matches." : "No one has created an account yet."}
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {students.map((student) => (
            <li key={student.id} className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/admin/students/${student.id}`}
                  className="font-semibold text-ink hover:text-saffron-ink"
                >
                  {student.name || student.email}
                </Link>
                {student.role === "ADMIN" && <Badge tone="accent">Admin</Badge>}
                {student._count.purchases > 0 && (
                  <Badge tone="success">
                    {student._count.purchases} {student._count.purchases === 1 ? "purchase" : "purchases"}
                  </Badge>
                )}
              </div>
              <p className="mt-1 break-all text-sm text-muted">
                {student.name && `${student.email} · `}
                {student.whatsapp && `+${student.whatsapp} · `}Joined {formatDate(student.createdAt)}
              </p>
              <div className="mt-3">
                <StudentContactLinks name={student.name} email={student.email} whatsapp={student.whatsapp} />
              </div>
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <nav aria-label="Student pages" className="mt-6 flex items-center justify-between text-sm">
          {pageNumber > 1 ? (
            <Link href={getStudentsPageHref(searchText, studentFilter, pageNumber - 1)} className="font-semibold text-saffron-ink">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Page {pageNumber} of {pageCount}
          </span>
          {pageNumber < pageCount ? (
            <Link href={getStudentsPageHref(searchText, studentFilter, pageNumber + 1)} className="font-semibold text-saffron-ink">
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
