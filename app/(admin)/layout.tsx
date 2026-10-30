import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { PageLoading } from "@/components/ui/loading/PageLoading";
import { SignedInHeader } from "@/components/ui/SignedInHeader";
import { MAIN_CONTENT_ID } from "@/components/ui/SkipLink";
import { requireAdminOrRedirect, STUDENT_HOME_PATH } from "@/lib/entitlements";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s — Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SignedInHeader>
        <Link
          href={STUDENT_HOME_PATH}
          className="hidden text-sm font-medium text-muted transition-colors hover:text-ink sm:block"
        >
          Student view
        </Link>
      </SignedInHeader>
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<PageLoading />}>
          <AdminOnly>{children}</AdminOnly>
        </Suspense>
      </main>
    </>
  );
}

async function AdminOnly({ children }: { children: ReactNode }) {
  await requireAdminOrRedirect();
  return children;
}
