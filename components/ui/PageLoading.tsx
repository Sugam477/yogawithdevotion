import { Container } from "@/components/ui/Container";

/** Fallback while a signed-in page checks the session and loads its data. */
export function PageLoading() {
  return (
    <Container className="py-16" role="status">
      <div className="h-10 w-64 max-w-full animate-pulse rounded-lg bg-sand" />
      <div className="mt-6 h-4 w-96 max-w-full animate-pulse rounded bg-sand" />
      <span className="sr-only">Loading…</span>
    </Container>
  );
}
