import { Eyebrow } from "@/components/ui/Eyebrow";

type AuthHeadingProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function AuthHeading({ eyebrow, title, description }: AuthHeadingProps) {
  return (
    <div className="mb-8">
      <Eyebrow className="mb-3">{eyebrow}</Eyebrow>
      <h1 className="font-display text-4xl leading-tight text-ink md:text-5xl">{title}</h1>
      <p className="mt-3 text-muted">{description}</p>
    </div>
  );
}
