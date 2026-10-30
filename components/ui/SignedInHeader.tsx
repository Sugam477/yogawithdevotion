import type { ReactNode } from "react";
import { Wordmark } from "@/components/marketing/Wordmark";
import { Container } from "@/components/ui/Container";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { signOutUser } from "@/lib/auth-actions";

type SignedInHeaderProps = {
  /** Area-specific links, shown between the wordmark and the account controls. */
  children?: ReactNode;
};

/** The header for the student and admin areas. Holds no user data, so it renders in the static shell. */
export function SignedInHeader({ children }: SignedInHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg md:bg-bg/85 md:backdrop-blur-md">
      <Container className="flex h-18 items-center justify-between gap-4">
        <Wordmark />
        <div className="flex items-center gap-3">
          {children}
          <ThemeToggle />
          <form action={signOutUser}>
            <SubmitButton variant="outline" className="px-4 py-2.5 text-sm">
              Sign out
            </SubmitButton>
          </form>
        </div>
      </Container>
    </header>
  );
}
