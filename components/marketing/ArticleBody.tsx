import Link from "next/link";
import { parseArticleBody, type InlinePart } from "@/lib/article-body";

function InlineText({ parts }: { parts: InlinePart[] }) {
  return parts.map((part, index) => {
    if (part.kind === "bold") {
      return (
        <strong key={index} className="font-semibold text-ink">
          {part.text}
        </strong>
      );
    }
    if (part.kind === "link") {
      const className = "font-semibold text-saffron-ink underline decoration-saffron-line underline-offset-4 hover:decoration-saffron";
      return part.href.startsWith("/") ? (
        <Link key={index} href={part.href} className={className}>
          {part.text}
        </Link>
      ) : (
        <a key={index} href={part.href} target="_blank" rel="noopener noreferrer" className={className}>
          {part.text}
        </a>
      );
    }
    return part.text;
  });
}

/** A blog post's text, set for comfortable reading on a phone. */
export function ArticleBody({ body }: { body: string }) {
  return (
    <div className="space-y-6 text-lg leading-[1.8] text-muted">
      {parseArticleBody(body).map((block, index) => {
        if (block.kind === "heading") {
          return (
            <h2 key={index} className="pt-6 font-display text-3xl leading-tight text-ink md:text-4xl">
              <InlineText parts={block.parts} />
            </h2>
          );
        }
        if (block.kind === "list") {
          return (
            <ul key={index} className="space-y-3 pl-1">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="flex gap-3">
                  <span aria-hidden="true" className="mt-3 size-1.5 shrink-0 rounded-full bg-saffron" />
                  <span>
                    <InlineText parts={item} />
                  </span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index}>
            <InlineText parts={block.parts} />
          </p>
        );
      })}
    </div>
  );
}
