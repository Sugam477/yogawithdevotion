import { Container } from "@/components/ui/Container";

/** Sign-in and create-account share one narrow, centred column. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <Container className="flex justify-center py-12 md:py-20">
      <div className="w-full max-w-md">{children}</div>
    </Container>
  );
}
