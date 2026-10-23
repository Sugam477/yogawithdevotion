import { AdminNavigation } from "@/components/admin/AdminNavigation";
import { Container } from "@/components/ui/Container";

export default function AdminAreaLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Container className="grid grid-cols-[minmax(0,1fr)] gap-8 py-8 md:py-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <AdminNavigation />
      </aside>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}
