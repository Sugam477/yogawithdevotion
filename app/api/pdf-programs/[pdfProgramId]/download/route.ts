import { NextResponse } from "next/server";
import { canDownloadPdfProgram } from "@/lib/entitlements";
import { createPrivateFileDownloadUrl } from "@/lib/storage";
import { recordIdSchema } from "@/lib/validations/course";

/**
 * Sends an allowed user to a five-minute signed link for the PDF. Everyone else
 * gets a 404, so the response never confirms that a file exists.
 */
export async function GET(
  _request: Request,
  context: RouteContext<"/api/pdf-programs/[pdfProgramId]/download">,
) {
  const parsedPdfProgramId = recordIdSchema.safeParse((await context.params).pdfProgramId);
  if (!parsedPdfProgramId.success) return notFoundResponse();

  const access = await canDownloadPdfProgram(parsedPdfProgramId.data);
  if (!access.isAllowed) return notFoundResponse();

  const downloadUrl = await createPrivateFileDownloadUrl({
    storageKey: access.pdfProgram.fileStorageKey,
    downloadFileName: `${access.pdfProgram.slug}.pdf`,
  });
  const response = NextResponse.redirect(downloadUrl, 303);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

function notFoundResponse() {
  return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "private, no-store" } });
}
