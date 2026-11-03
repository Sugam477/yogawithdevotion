import { PdfProgramList, getPdfProgramListMetadata } from "@/app/(marketing)/pdf-programs/_components/PdfProgramList";

export const metadata = getPdfProgramListMetadata(1);

/** Page 1 of the programs. It reads nothing from the request, so it is built once and cached. */
export default function PdfProgramsPage() {
  return <PdfProgramList pageNumber={1} />;
}
