import Link from "next/link";
import { Wordmark } from "@/components/marketing/Wordmark";
import { Container } from "@/components/ui/Container";
import {
  coursesLink,
  navigationLinks,
  pdfProgramsLink,
  studioEssentialsLink,
} from "@/lib/content/navigation";
import { getSocialProfileLinks } from "@/lib/contact";
import { getContentBlock } from "@/lib/queries/content-blocks";

const footerLinkClassName = "text-muted transition-colors hover:text-ink";

export async function SiteFooter() {
  const contact = await getContentBlock("site.contact");
  const socialProfileLinks = getSocialProfileLinks(contact);

  return (
    <footer className="border-t border-line bg-bg">
      <Container className="grid gap-12 py-16 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-sm">
          <Wordmark />
          <p className="mt-4 leading-relaxed text-muted">
            Yoga, Mat Pilates, breathwork and sound healing — taught with
            devotion.
          </p>
        </div>

        <nav aria-label="Footer">
          <p className="mb-4 text-sm font-semibold text-ink">Explore</p>
          <ul className="space-y-3">
            {[...navigationLinks, coursesLink, pdfProgramsLink, studioEssentialsLink].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={footerLinkClassName}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="mb-4 text-sm font-semibold text-ink">Connect</p>
          <ul className="space-y-3">
            {socialProfileLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className={footerLinkClassName}>
                  {link.label}
                </a>
              </li>
            ))}
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className={`${footerLinkClassName} break-all`}>
                  {contact.email}
                </a>
              </li>
            )}
          </ul>
        </div>
      </Container>

      <Container className="flex flex-col gap-3 border-t border-line py-6 text-sm text-faint sm:flex-row sm:justify-between">
        <p>© YogaWithDevotion. All rights reserved.</p>
        <Link href="/sign-in" className="transition-colors hover:text-ink">
          Sign in
        </Link>
      </Container>
    </footer>
  );
}
