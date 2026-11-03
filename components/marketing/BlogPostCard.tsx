import { ArrowRight, Flower2 } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { FramedImage } from "@/components/ui/FramedImage";
import { formatDate } from "@/lib/dates";
import type { BlogPostCardFields } from "@/lib/queries/blog-posts";

type BlogPostCardProps = {
  blogPost: BlogPostCardFields;
  /** "h3" when the cards sit under a section heading of their own. */
  headingLevel?: "h2" | "h3";
};

/** An article on the blog page and under other articles. The whole card is one link. */
export function BlogPostCard({ blogPost, headingLevel: HeadingTag = "h2" }: BlogPostCardProps) {
  return (
    <Card className="group relative flex h-full flex-col overflow-hidden p-0 hover-lift">
      <div className="relative aspect-video bg-sand">
        {blogPost.coverImageUrl ? (
          <FramedImage
            src={blogPost.coverImageUrl}
            alt=""
            sizes="(min-width: 1280px) 440px, (min-width: 640px) 50vw, 100vw"
            framing={blogPost.coverImageFraming}
            className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <span className="grid h-full place-items-center text-saffron-line">
            <Flower2 size={48} strokeWidth={1} aria-hidden />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        {blogPost.publishedAt && (
          <time dateTime={blogPost.publishedAt.toISOString()} className="text-sm text-faint">
            {formatDate(blogPost.publishedAt)}
          </time>
        )}
        <HeadingTag className="mt-2 font-display text-2xl leading-tight text-ink">
          {/* The stretched link makes the whole card clickable with one link for screen readers. */}
          <Link
            href={`/blog/${blogPost.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
          >
            {blogPost.title}
          </Link>
        </HeadingTag>
        <p className="mt-3 line-clamp-3 flex-1 leading-relaxed text-muted">{blogPost.excerpt}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-saffron-ink">
          Read article
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Card>
  );
}
