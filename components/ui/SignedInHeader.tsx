import type { ReactNode } from "react";
import { Wordmark } from "@/components/marketing/Wordmark";
import { AccountMenu } from "@/components/ui/AccountMenu";
import { Container } from "@/components/ui/Container";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

type SignedInHeaderProps = {
  /** Area-specific links, shown between the wordmark and the account controls. */
  children?: ReactNode;
};

/** The header for the student and admin areas. Only the account menu reads the session; the rest renders in the static shell. */
export function SignedInHeader({ children }: SignedInHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg md:bg-bg/85 md:backdrop-blur-md">
      <Container className="flex h-18 items-center justify-between gap-4">
        <Wordmark />
        <div className="flex items-center gap-3">
          {children}
          <ThemeToggle />
          <AccountMenu />
        </div>
      </Container>
    </header>
  );
}
