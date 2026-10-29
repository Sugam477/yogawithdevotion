import { ArrowRight } from "lucide-react";
import { FreePracticeVideoCard } from "@/components/marketing/FreePracticeVideoCard";
import { ButtonLink } from "@/components/ui/Button";
import { CardRow, isCarouselRow, isPartialRow } from "@/components/ui/CardRow";
import { Container } from "@/components/ui/Container";
import { EmphasisText } from "@/components/ui/EmphasisText";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { FreePracticeContent } from "@/lib/validations/content";
import { getYoutubeVideoId } from "@/lib/youtube";

type FreePracticeSectionProps = {
  content: FreePracticeContent;
  /** Her channel, from the contact details; empty hides the "all videos" link. */
  youtubeChannelUrl: string;
};

/** Free YouTube practices, as a first taste of her teaching. Renders nothing until she adds a video. */
export function FreePracticeSection({ content, youtubeChannelUrl }: FreePracticeSectionProps) {
  const videos = content.videos.flatMap((video) => {
    const videoId = getYoutubeVideoId(video.youtubeUrl);
    return videoId ? [{ video, videoId }] : [];
  });
  if (videos.length === 0) return null;

  return (
    <section id="free-practice" className="scroll-mt-24 pt-20 md:pt-24">
      <Container>
        <SectionHeading
          eyebrow="Free practice"
          title={<EmphasisText text={content.headline} />}
          description={content.description || undefined}
          isCentered={isPartialRow(videos.length)}
          className={isCarouselRow(videos.length) ? "mb-8 sm:-mb-14" : undefined}
        />
        <CardRow
          label="Free practice videos"
          items={videos.map(({ video, videoId }, index) => ({
            key: `${videoId}-${index}`,
            card: <FreePracticeVideoCard video={video} videoId={videoId} />,
          }))}
        />
        {youtubeChannelUrl && (
          <div className="mt-10 flex justify-center">
            <ButtonLink href={youtubeChannelUrl} target="_blank" rel="noopener noreferrer" variant="outline">
              See all videos on YouTube <ArrowRight size={18} aria-hidden />
            </ButtonLink>
          </div>
        )}
      </Container>
    </section>
  );
}
