import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { requireAdminOrRedirect } from "@/lib/entitlements";

export default async function AdminHomePage() {
  // Checked here as well as in the layout: a layout does not re-run on every
  // navigation, so a page never relies on it alone.
  const admin = await requireAdminOrRedirect();

  return (
    <Container className="py-12 md:py-16">
      <Eyebrow className="mb-3">Admin</Eyebrow>
      <h1 className="font-display text-4xl text-ink md:text-5xl">
        Hello{admin.name ? `, ${admin.name}` : ""}
      </h1>
      <Card className="mt-10 max-w-xl">
        <h2 className="text-lg font-bold text-ink">Nothing to manage yet</h2>
        <p className="mt-2 text-muted">
          Courses, lessons, pricing and page content will be managed from here.
        </p>
      </Card>
    </Container>
  );
}
