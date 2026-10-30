import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { YoutubeLightboxLink } from "@/components/marketing/YoutubeLightboxLink";
import { Card } from "@/components/ui/Card";
import { CardRow, isCarouselRow, isPartialRow } from "@/components/ui/CardRow";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PlayBadge } from "@/components/ui/PlayBadge";
import { StarRating } from "@/components/ui/StarRating";
import { joinClassNames } from "@/lib/class-names";
import type { TestimonialsContent } from "@/lib/validations/content";
import { getYoutubeThumbnailUrl, getYoutubeVideoId, isYoutubeShortsUrl } from "@/lib/youtube";

type TestimonialsSectionProps = {
  content: TestimonialsContent;
};

type Testimonial = TestimonialsContent["items"][number];
type RatingSummary = TestimonialsContent["ratingSummary"];

/**
 * Real student feedback — words, a message screenshot or a short video — in
 * one row that swipes on phones. Renders nothing until there is some.
 */
export function TestimonialsSection({ content }: TestimonialsSectionProps) {
  const testimonials = content.items;
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="pb-20 md:pb-24">
      <Container>
        <div
          className={joinClassNames(
            "reveal flex flex-col gap-8",
            // One or two cards sit centred below, so the heading centres too.
            isPartialRow(testimonials.length)
              ? "items-center text-center"
              : "md:flex-row md:items-end md:justify-between",
            isCarouselRow(testimonials.length) && "mb-8",
          )}
        >
          <div className="max-w-2xl">
            <Eyebrow className="mb-4">Kind words</Eyebrow>
            <h2 className="font-display text-4xl leading-[1.02] text-ink md:text-5xl lg:text-6xl">
              What my students <em className="italic">say</em>
            </h2>
          </div>
          <RatingSummaryBadge summary={content.ratingSummary} />
        </div>
        <CardRow
          label="Student testimonials"
          items={testimonials.map((testimonial, index) => ({
            key: `${testimonial.studentName}-${index}`,
            card: <TestimonialCard testimonial={testimonial} />,
          }))}
        />
      </Container>
    </section>
  );
}

/** "4.9 ★★★★★ · 42 reviews on Google ↗" — only once she has entered a real rating. */
function RatingSummaryBadge({ summary }: { summary: RatingSummary }) {
  if (!summary.averageRating) return null;
  const averageRating = Number(summary.averageRating);
  const countLabel = summary.reviewCount
    ? `${summary.reviewCount} ${summary.reviewCount === "1" ? "review" : "reviews"}${summary.sourceName ? ` on ${summary.sourceName}` : ""}`
    : summary.sourceName
      ? `on ${summary.sourceName}`
      : "";

  const badge = (
    <>
      <span className="font-display text-5xl leading-none text-ink">{summary.averageRating}</span>
      <span className="flex flex-col gap-1">
        <StarRating rating={averageRating} />
        {countLabel && (
          <span className="inline-flex items-center gap-1 text-sm text-muted">
            {countLabel}
            {summary.reviewsUrl && <ArrowUpRight size={14} aria-hidden />}
          </span>
        )}
      </span>
    </>
  );

  const badgeClassName = "flex shrink-0 items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-4";
  return summary.reviewsUrl ? (
    <a href={summary.reviewsUrl} target="_blank" rel="noopener noreferrer" className={joinClassNames(badgeClassName, "hover-lift")}>
      {badge}
      <span className="sr-only">(read the reviews, opens in a new tab)</span>
    </a>
  ) : (
    <div className={badgeClassName}>{badge}</div>
  );
}

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  const videoId = getYoutubeVideoId(testimonial.videoUrl);
  const isShort = isYoutubeShortsUrl(testimonial.videoUrl);
  const hasMedia = Boolean(videoId || testimonial.screenshotSource);

  return (
    <Card className={joinClassNames("group flex w-full flex-col overflow-hidden p-0", videoId && "hover-lift")}>
      {videoId ? (
        <YoutubeLightboxLink
          videoId={videoId}
          title={`${testimonial.studentName} on practising with me`}
          isVertical={isShort}
          className={joinClassNames(
            "relative block overflow-hidden bg-cinema focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-saffron",
            // YouTube's thumbnail is 4:3 with black bars: a 16:9 frame trims them exactly; a Short gets a square.
            isShort ? "aspect-square" : "aspect-video",
          )}
        >
          <Image
            src={getYoutubeThumbnailUrl(videoId)}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
            // A Short's thumbnail is a tall picture with black bars at the sides: zoom past them.
            className={joinClassNames(
              "object-cover transition-transform duration-500",
              isShort ? "scale-[1.8] group-hover:scale-[1.85]" : "group-hover:scale-[1.03]",
            )}
          />
          <PlayBadge />
          <span className="sr-only">Play {testimonial.studentName}&rsquo;s video</span>
        </YoutubeLightboxLink>
      ) : (
        testimonial.screenshotSource && (
          // Screenshots vary in shape; contain keeps every word of the message visible.
          <div className="relative mx-6 mt-6 aspect-[4/5] overflow-hidden rounded-lg bg-sand md:mx-7 md:mt-7">
            <Image
              src={testimonial.screenshotSource}
              alt={testimonial.screenshotAlternativeText || `Message from ${testimonial.studentName}`}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
              className="object-contain"
            />
          </div>
        )
      )}

      <div className="relative flex flex-1 flex-col p-6 md:p-7">
        {!hasMedia && (
          // A large soft quotation mark gives words-only cards some presence beside photo cards.
          <span aria-hidden="true" className="pointer-events-none absolute right-6 top-2 font-display text-8xl leading-none text-saffron-line">
            &rdquo;
          </span>
        )}
        {testimonial.rating > 0 && <StarRating rating={testimonial.rating} className="mb-4" />}
        {testimonial.quote && (
          <blockquote
            className={joinClassNames(
              "font-display leading-snug text-ink",
              hasMedia ? "text-xl md:text-2xl" : "text-2xl md:text-3xl",
            )}
          >
            &ldquo;{testimonial.quote}&rdquo;
          </blockquote>
        )}
        <div className="mt-auto flex items-center gap-3 pt-6">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-saffron-soft font-semibold text-saffron-ink"
          >
            {testimonial.studentName.charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink">{testimonial.studentName}</span>
            {testimonial.context && <span className="block truncate text-sm text-faint">{testimonial.context}</span>}
          </span>
        </div>
      </div>
    </Card>
  );
}
