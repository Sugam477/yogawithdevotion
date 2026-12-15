import { Mail } from "lucide-react";
import Link from "next/link";
import { SocialLinks } from "@/components/marketing/SocialLinks";
import { Wordmark } from "@/components/marketing/Wordmark";
import { Container } from "@/components/ui/Container";
import { getSocialProfileLinks } from "@/lib/contact";
import { LEGAL_DOCUMENTS, LEGAL_DOCUMENT_NAMES } from "@/lib/content/legal-documents";
import {
  coursesLink,
  navigationLinks,
  pdfProgramsLink,
  studioEssentialsLink,
} from "@/lib/content/navigation";
import { features } from "@/lib/features";
import { getContentBlock } from "@/lib/queries/content-blocks";

const footerLinkClassName = "text-muted transition-colors hover:text-ink";

const footerExploreLinks = [
  ...navigationLinks,
  coursesLink,
  ...(features.pdfPrograms ? [pdfProgramsLink] : []),
  ...(features.studioEssentials ? [studioEssentialsLink] : []),
];

export async function SiteFooter() {
  const contact = await getContentBlock("site.contact");
  // Until her details are saved there is nothing to connect to, so the column stays out.
  const hasContactLinks = Boolean(contact.email) || getSocialProfileLinks(contact).length > 0;

  return (
    <footer className="border-t border-line bg-bg">
      <Container className="grid gap-12 py-16 md:grid-cols-[1.6fr_1fr_1.3fr]">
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
            {footerExploreLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={footerLinkClassName}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {hasContactLinks && (
          <div>
            <p className="mb-4 text-sm font-semibold text-ink">Connect</p>
            <SocialLinks profiles={contact} className="mb-4" />
            <ul className="space-y-3">
              {contact.email && (
                <li>
                  <a href={`mailto:${contact.email}`} className={`${footerLinkClassName} inline-flex items-center gap-2 break-all`}>
                    <Mail size={16} className="shrink-0" aria-hidden />
                    {contact.email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        )}
      </Container>

      <Container className="flex flex-col gap-3 border-t border-line py-6 text-sm text-faint sm:flex-row sm:justify-between">
        <p>© YogaWithDevotion. All rights reserved.</p>
        <nav aria-label="Legal">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL_DOCUMENT_NAMES.map((documentName) => (
              <li key={documentName}>
                <Link href={LEGAL_DOCUMENTS[documentName].path} className="transition-colors hover:text-ink">
                  {LEGAL_DOCUMENTS[documentName].title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/sign-in" className="transition-colors hover:text-ink">
                Sign in
              </Link>
            </li>
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
