import Link from "next/link";
import { Wordmark } from "@/components/marketing/Wordmark";
import { Container } from "@/components/ui/Container";
import { navigationLinks } from "@/lib/content/home";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-sand">
      <Container className="grid gap-12 py-16 md:grid-cols-[2fr_1fr]">
        <div className="max-w-sm">
          <Wordmark />
          <p className="mt-4 leading-relaxed text-muted">
            Yoga and sound healing, taught with devotion. Online, from India, for
            students everywhere.
          </p>
        </div>

        <nav aria-label="Footer">
          <p className="mb-4 text-sm font-semibold text-ink">Explore</p>
          <ul className="space-y-3">
            {navigationLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-muted transition-colors hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>

      <Container className="border-t border-line py-6">
        <p className="text-sm text-faint">
          © YogaWithDevotion. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
