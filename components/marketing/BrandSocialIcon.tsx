import type { ReactNode } from "react";
import type { SocialNetwork } from "@/lib/contact";
import { joinClassNames } from "@/lib/class-names";

/*
 * The networks' own logos — white marks on their brand colour — for places
 * where being recognised at a glance matters more than blending in. Colours
 * come from the brand-mark tokens; the small outline icons are SocialIcon.
 */

const badgeClassNames: Record<SocialNetwork, string> = {
  instagram: "bg-linear-45 from-instagram-start via-instagram-middle to-instagram-end",
  youtube: "bg-youtube",
  facebook: "bg-facebook",
};

const marks: Record<SocialNetwork, ReactNode> = {
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth={2}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" stroke="none" />
    </g>
  ),
  youtube: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" />
      <path d="m10 9 5 3-5 3z" className="fill-youtube" />
    </>
  ),
  facebook: (
    <path
      d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4a21 21 0 0 0-2.3-.1c-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z"
      fill="currentColor"
    />
  ),
};

type BrandSocialIconProps = {
  network: SocialNetwork;
  className?: string;
};

export function BrandSocialIcon({ network, className }: BrandSocialIconProps) {
  return (
    <span
      className={joinClassNames(
        "grid place-items-center rounded-full text-on-brand",
        badgeClassNames[network],
        className,
      )}
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" className="size-1/2">
        {marks[network]}
      </svg>
    </span>
  );
}
