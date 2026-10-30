import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { PageLoading } from "@/components/ui/loading/PageLoading";
import { SignedInHeader } from "@/components/ui/SignedInHeader";
import { MAIN_CONTENT_ID } from "@/components/ui/SkipLink";
import { requireSignedInUserOrRedirect } from "@/lib/entitlements";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function StudentLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SignedInHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 outline-none">
        {/* Reading the session is request-time work, so it sits behind a
            boundary and the header still renders instantly. */}
        <Suspense fallback={<PageLoading />}>
          <SignedInOnly>{children}</SignedInOnly>
        </Suspense>
      </main>
    </>
  );
}

async function SignedInOnly({ children }: { children: ReactNode }) {
  await requireSignedInUserOrRedirect();
  return children;
}
