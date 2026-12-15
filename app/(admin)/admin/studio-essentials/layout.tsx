import { notFound } from "next/navigation";
import { features } from "@/lib/features";

/** Studio essentials is switched off in lib/features.ts: every page under here is not found until it is back. */
export default function AdminStudioEssentialsLayout({ children }: LayoutProps<"/admin/studio-essentials">) {
  if (!features.studioEssentials) notFound();
  return children;
}
