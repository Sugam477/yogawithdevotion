import { Play } from "lucide-react";

/** The round saffron play button centred on a video thumbnail. Grows with its `group` card on hover. */
export function PlayBadge() {
  return (
    <span
      aria-hidden="true"
      className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-saffron text-on-saffron shadow-lg transition-transform group-hover:scale-110"
    >
      <Play size={22} fill="currentColor" className="ml-0.5" />
    </span>
  );
}
