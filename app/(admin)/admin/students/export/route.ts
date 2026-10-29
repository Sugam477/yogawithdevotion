import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/entitlements";
import { getStudentContactBatchesForExport } from "@/lib/queries/users";
import { studentFilterSchema, studentSearchTextSchema } from "@/lib/validations/student";

const CSV_HEADER = ["Name", "Email", "WhatsApp", "Joined", "Completed purchases"];

/**
 * Quotes every cell, and prefixes cells a spreadsheet would run as a formula
 * (=, +, -, @) so a name like "=HYPERLINK(...)" stays plain text.
 */
function toCsvRow(cells: (string | number)[]): string {
  return (
    cells
      .map((cell) => {
        const text = String(cell);
        const safeText = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
        return `"${safeText.replace(/"/g, '""')}"`;
      })
      .join(",") + "\r\n"
  );
}

/** The admin's students list as a CSV of contact details, honouring the same search and filter. */
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "private, no-store" } });
  }

  const searchText = studentSearchTextSchema.parse(request.nextUrl.searchParams.get("search") ?? "");
  const studentFilter = studentFilterSchema.parse(request.nextUrl.searchParams.get("filter"));
  const encoder = new TextEncoder();

  const csvStream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        // The byte-order mark makes Excel read the file as UTF-8, so names in Hindi and other scripts survive.
        controller.enqueue(encoder.encode("﻿" + toCsvRow(CSV_HEADER)));
        for await (const batch of getStudentContactBatchesForExport(searchText, studentFilter)) {
          const rows = batch.map((student) =>
            toCsvRow([
              student.name ?? "",
              student.email,
              student.whatsapp ? `+${student.whatsapp}` : "",
              student.createdAt.toISOString().slice(0, 10),
              student._count.purchases,
            ]),
          );
          controller.enqueue(encoder.encode(rows.join("")));
        }
        controller.close();
      } catch (error) {
        console.error("Student contacts export failed", error);
        controller.error(error);
      }
    },
  });

  const fileDate = new Date().toISOString().slice(0, 10);
  return new NextResponse(csvStream, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="students-${fileDate}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
