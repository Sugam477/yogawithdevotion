import { Button, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";

type ErrorStateProps = {
  /** The small label above the title; a missing page isn't a failure, so it says so. */
  eyebrow?: string;
  title: string;
  description: string;
  /** Shown as "Try again" when the failure might be temporary. */
  onRetry?: () => void;
  homeHref?: string;
};

/** The shared body of every error.tsx and not-found.tsx. Says what happened and what to do next. */
export function ErrorState({
  eyebrow = "Something went wrong",
  title,
  description,
  onRetry,
  homeHref = "/",
}: ErrorStateProps) {
  return (
    <Container className="py-24 md:py-32">
      <div className="max-w-xl">
        <Eyebrow className="mb-4">{eyebrow}</Eyebrow>
        <h1 className="font-display text-4xl leading-[1.05] text-ink md:text-5xl">{title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">{description}</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          {onRetry && <Button onClick={onRetry}>Try again</Button>}
          <ButtonLink href={homeHref} variant={onRetry ? "outline" : "primary"}>
            Go to the home page
          </ButtonLink>
        </div>
      </div>
    </Container>
  );
}
