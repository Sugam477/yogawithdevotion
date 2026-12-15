import { notFound } from "next/navigation";
import { features } from "@/lib/features";

/** PDF programs is switched off in lib/features.ts: every page under here is not found until it is back. */
export default function AdminPdfProgramsLayout({ children }: LayoutProps<"/admin/pdf-programs">) {
  if (!features.pdfPrograms) notFound();
  return children;
}
