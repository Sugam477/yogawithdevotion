"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/ui/ErrorState";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // Until error monitoring lands (Phase 6), the browser console is where this shows up.
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      title="This page didn't load"
      description="Something went wrong on our side. Try again, and if it keeps happening, come back in a little while."
      onRetry={retry}
      homeHref="/my-practice"
    />
  );
}
