import Link from "next/link";
import { MobileNavigation } from "@/components/marketing/MobileNavigation";
import { Wordmark } from "@/components/marketing/Wordmark";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { navigationLinks, type NavigationLink } from "@/lib/content/home";

const headerCallToAction: NavigationLink = {
  label: "Start your practice",
  href: "/#offerings",
};

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/85 backdrop-blur-md">
      <Container className="relative flex h-18 items-center justify-between gap-6">
        <Wordmark />

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {navigationLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm font-medium text-muted transition-colors hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="hidden md:block">
            <ButtonLink
              href={headerCallToAction.href}
              className="px-5 py-2.5 text-sm"
            >
              {headerCallToAction.label}
            </ButtonLink>
          </div>
          <MobileNavigation
            links={navigationLinks}
            callToAction={headerCallToAction}
          />
        </div>
      </Container>
    </header>
  );
}
