import { MessageCircle } from "lucide-react";
import { BrandSocialIcon } from "@/components/marketing/BrandSocialIcon";
import { getButtonClassName } from "@/components/ui/Button";
import { getInstagramDirectMessageUrl, getSocialProfileLinks, type SocialNetwork } from "@/lib/contact";
import type { ContactContent } from "@/lib/validations/content";

type SocialCommunityCardsProps = {
  contact: ContactContent;
};

const networkDetails: Record<
  SocialNetwork,
  { followActionLabel: string; tagline: string; getAudienceLabel: (contact: ContactContent) => string }
> = {
  instagram: {
    followActionLabel: "Follow",
    tagline: "Daily practice and life on the mat",
    getAudienceLabel: (contact) => contact.instagramFollowersLabel && `${contact.instagramFollowersLabel} followers`,
  },
  youtube: {
    followActionLabel: "Subscribe",
    tagline: "Free classes to practise at home",
    getAudienceLabel: (contact) => contact.youtubeSubscribersLabel && `${contact.youtubeSubscribersLabel} subscribers`,
  },
  facebook: {
    followActionLabel: "Follow",
    tagline: "Updates, events and community",
    getAudienceLabel: (contact) => contact.facebookFollowersLabel && `${contact.facebookFollowersLabel} followers`,
  },
};

/**
 * One card per social profile she has filled in, each with a clear action.
 * Instagram also gets "Message me", straight into her DMs — the quickest way
 * for a new visitor to start a conversation.
 */
export function SocialCommunityCards({ contact }: SocialCommunityCardsProps) {
  const links = getSocialProfileLinks(contact);
  if (links.length === 0) return null;
  const instagramDirectMessageUrl = getInstagramDirectMessageUrl(contact.instagramUrl);

  return (
    <div className="mt-16">
      <h3 className="font-display text-3xl text-ink md:text-4xl">
        Join my <em className="italic text-saffron-ink">community</em>
      </h3>
      <ul className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-4">
        {links.map((link) => {
          const details = networkDetails[link.network];
          const audienceLabel = details.getAudienceLabel(contact);
          const isInstagramWithMessage = link.network === "instagram" && instagramDirectMessageUrl;
          return (
            <li key={link.network} className="flex w-full sm:w-[calc((100%-2rem)/3)] sm:min-w-56">
              <div className="group flex h-full w-full items-start gap-4 rounded-2xl border border-line bg-surface p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-saffron-line hover:shadow-lg sm:flex-col sm:items-center sm:gap-0 sm:p-7 sm:text-center">
                <BrandSocialIcon
                  network={link.network}
                  className="size-14 shrink-0 shadow-md transition-transform duration-300 group-hover:scale-110"
                />
                <div className="min-w-0 flex-1 sm:mt-4 sm:flex sm:w-full sm:flex-col">
                  <p className="font-display text-2xl leading-tight text-ink">{link.label}</p>
                  <p className="mt-1 text-sm text-muted">{audienceLabel || details.tagline}</p>
                  {/* mt-auto keeps every card's buttons on one line across the row, whatever the text above. */}
                  <div className="mt-3 flex flex-wrap gap-2 sm:mt-auto sm:flex-col sm:pt-5">
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      // Outline, so the one solid button on the row is "Message me".
                      className={getButtonClassName("outline", "min-h-10 px-5 py-2 text-sm sm:w-full")}
                    >
                      {details.followActionLabel}
                      <span className="sr-only"> on {link.label} (opens in a new tab)</span>
                    </a>
                    {isInstagramWithMessage && (
                      <a
                        href={instagramDirectMessageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={getButtonClassName("primary", "min-h-10 px-5 py-2 text-sm sm:w-full")}
                      >
                        <MessageCircle size={16} aria-hidden /> Message me
                        <span className="sr-only"> on Instagram (opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
