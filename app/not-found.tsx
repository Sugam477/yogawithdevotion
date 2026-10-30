import type { Metadata } from "next";
import { ErrorState } from "@/components/ui/ErrorState";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFoundPage() {
  return (
    <main className="flex-1">
      <ErrorState
        eyebrow="Page not found"
        title="This page doesn't exist"
        description="The link may be old or mistyped. Everything on the site starts from the home page."
      />
    </main>
  );
}
