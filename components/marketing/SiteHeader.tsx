import Link from "next/link";
import { MobileNavigation } from "@/components/marketing/MobileNavigation";
import { Wordmark } from "@/components/marketing/Wordmark";
import { AccountMenu } from "@/components/ui/AccountMenu";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { bookSessionLink } from "@/lib/booking";
import { navigationLinks } from "@/lib/content/navigation";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 header-elevate border-b border-line/70 bg-bg md:bg-bg/95 md:backdrop-blur-md">
      <Container className="relative flex h-18 items-center justify-between gap-6">
        <Wordmark />

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-8">
            {navigationLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-[15px] font-medium text-muted transition-colors hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <AccountMenu />
          <div className="hidden md:block">
            <ButtonLink
              href={bookSessionLink.href}
              className="px-5 py-2.5 text-sm"
            >
              {bookSessionLink.label}
            </ButtonLink>
          </div>
          <MobileNavigation
            links={navigationLinks}
            callToAction={bookSessionLink}
          />
        </div>
      </Container>
    </header>
  );
}
