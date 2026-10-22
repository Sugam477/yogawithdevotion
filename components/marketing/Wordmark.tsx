import Link from "next/link";

export function Wordmark() {
  return (
    <Link
      href="/"
      className="font-display text-2xl text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-saffron"
    >
      YogaWith<em className="italic text-saffron-ink">Devotion</em>
    </Link>
  );
}
