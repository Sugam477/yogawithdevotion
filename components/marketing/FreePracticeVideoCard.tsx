import { ArrowRight, Play } from "lucide-react";
import Image from "next/image";
import { YoutubeLightboxLink } from "@/components/marketing/YoutubeLightboxLink";
import { Card } from "@/components/ui/Card";
import type { FreePracticeVideo } from "@/lib/validations/content";
import { getYoutubeThumbnailUrl } from "@/lib/youtube";

type FreePracticeVideoCardProps = {
  video: FreePracticeVideo;
  videoId: string;
};

/**
 * A YouTube thumbnail that plays the video in a pop-up. Only a thumbnail until
 * then: a player costs about a megabyte per card before anyone presses play.
 */
export function FreePracticeVideoCard({ video, videoId }: FreePracticeVideoCardProps) {
  return (
    <Card className="group relative flex w-full flex-col overflow-hidden p-0 hover-lift">
      <div className="relative aspect-video bg-sand">
        <Image
          src={getYoutubeThumbnailUrl(videoId)}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-saffron text-on-saffron shadow-lg transition-transform group-hover:scale-110"
        >
          <Play size={22} fill="currentColor" className="ml-0.5" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-2xl leading-tight text-ink">{video.title}</h3>
        {video.description && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{video.description}</p>
        )}
        <div className="mt-auto pt-5">
          <div className="border-t border-line pt-4">
            {/* The ::after stretches this link over the whole card, so the thumbnail is clickable too. */}
            <YoutubeLightboxLink
              videoId={videoId}
              title={video.title}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink after:absolute after:inset-0 after:rounded-xl group-hover:text-saffron-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
            >
              Start practising <ArrowRight size={16} aria-hidden />
              <span className="sr-only">: {video.title}</span>
            </YoutubeLightboxLink>
          </div>
        </div>
      </div>
    </Card>
  );
}
