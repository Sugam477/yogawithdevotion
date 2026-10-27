import { SocialIcon } from "@/components/marketing/SocialIcon";
import { getSocialProfileLinks } from "@/lib/contact";
import { joinClassNames } from "@/lib/class-names";

type SocialLinksProps = {
  profiles: Parameters<typeof getSocialProfileLinks>[0];
  className?: string;
};

/** Round icon-only buttons for her social profiles. The name is there for screen readers. */
export function SocialLinks({ profiles, className }: SocialLinksProps) {
  const links = getSocialProfileLinks(profiles);
  if (links.length === 0) return null;

  return (
    <ul className={joinClassNames("flex flex-wrap gap-3", className)}>
      {links.map((link) => (
        <li key={link.network}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.label} (opens in a new tab)`}
            title={link.label}
            className="grid size-11 place-items-center rounded-full border border-line text-muted transition-colors hover:border-saffron-line hover:bg-saffron-soft hover:text-saffron-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
          >
            <SocialIcon network={link.network} />
          </a>
        </li>
      ))}
    </ul>
  );
}
