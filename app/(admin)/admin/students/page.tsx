import { Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { formatDate } from "@/lib/dates";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getStudentsForAdmin } from "@/lib/queries/users";

export const metadata: Metadata = { title: "Students" };

const pageNumberSchema = z.coerce.number().int().min(1).catch(1);
const searchTextSchema = z.string().trim().max(100).catch("");

function getStudentsPageHref(searchText: string, pageNumber: number) {
  const searchParams = new URLSearchParams();
  if (searchText) searchParams.set("search", searchText);
  if (pageNumber > 1) searchParams.set("page", String(pageNumber));
  const query = searchParams.toString();
  return query ? `/admin/students?${query}` : "/admin/students";
}

export default async function AdminStudentsPage({ searchParams }: PageProps<"/admin/students">) {
  await requireAdminOrRedirect();
  const resolvedSearchParams = await searchParams;
  const pageNumber = pageNumberSchema.parse(resolvedSearchParams.page);
  const searchText = searchTextSchema.parse(resolvedSearchParams.search ?? "");
  const { students, totalStudentCount, pageCount } = await getStudentsForAdmin(pageNumber, searchText);

  return (
    <>
      <AdminPageHeading
        title="Students"
        description="Everyone with an account, newest first, and what they've bought."
      />

      {/* A plain GET form: the search lives in the URL, so it works without JavaScript and can be bookmarked. */}
      <form action="/admin/students" className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end">
        <TextField
          label="Search by name or email"
          name="search"
          type="search"
          defaultValue={searchText}
          className="flex-1"
        />
        <Button type="submit" variant="outline">
          <Search size={18} aria-hidden /> Search
        </Button>
      </form>

      <p className="mb-4 text-sm text-muted" aria-live="polite">
        {totalStudentCount === 1 ? "1 account" : `${totalStudentCount} accounts`}
        {searchText && ` matching “${searchText}”`}
      </p>

      {totalStudentCount === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
          {searchText ? "No one matches that search." : "No one has created an account yet."}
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
                {student.name && `${student.email} · `}Joined {formatDate(student.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <nav aria-label="Student pages" className="mt-6 flex items-center justify-between text-sm">
          {pageNumber > 1 ? (
            <Link href={getStudentsPageHref(searchText, pageNumber - 1)} className="font-semibold text-saffron-ink">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Page {pageNumber} of {pageCount}
          </span>
          {pageNumber < pageCount ? (
            <Link href={getStudentsPageHref(searchText, pageNumber + 1)} className="font-semibold text-saffron-ink">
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
