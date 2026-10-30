import { ArrowRight, PlayCircle } from "lucide-react";
import Link from "next/link";
import { PriceTag } from "@/components/marketing/PriceTag";
import { FramedImage } from "@/components/ui/FramedImage";
import { Card } from "@/components/ui/Card";

export type CourseCardData = {
  slug: string;
  title: string;
  summary: string;
  /** e.g. "8 lessons · 2 h 30 min". */
  lengthLabel: string;
  priceLabel: string;
  compareAtLabel: string | null;
  thumbnailUrl: string | null;
  thumbnailFraming: string | null;
};

export function CourseCard({ course }: { course: CourseCardData }) {
  return (
    <Card className="group relative flex h-full flex-col overflow-hidden p-0 hover-lift">
      <div className="relative aspect-video bg-sand">
        {course.thumbnailUrl ? (
          <FramedImage
            src={course.thumbnailUrl}
            alt=""
            sizes="(min-width: 1280px) 440px, (min-width: 640px) 50vw, 100vw"
            framing={course.thumbnailFraming}
            className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <span className="grid h-full place-items-center text-saffron-ink">
            <PlayCircle size={40} aria-hidden />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-7">
        <p className="text-sm text-faint">{course.lengthLabel}</p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight text-ink">
          {/* The stretched link makes the whole card clickable with one link for screen readers. */}
          <Link
            href={`/courses/${course.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
          >
            {course.title}
          </Link>
        </h2>
        <p className="mt-3 flex-1 leading-relaxed text-muted">{course.summary}</p>
        <div className="mt-6 flex items-center justify-between gap-4">
          <PriceTag priceLabel={course.priceLabel} compareAtLabel={course.compareAtLabel} />
          <ArrowRight
            size={18}
            className="shrink-0 text-saffron-ink transition-transform group-hover:translate-x-1"
            aria-hidden
          />
        </div>
      </div>
    </Card>
  );
}
