import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

/** Internal page for checking tokens in both themes. Not for search engines. */
export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const surfaceTokens = [
  { name: "bg", className: "bg-bg" },
  { name: "sand", className: "bg-sand" },
  { name: "surface", className: "bg-surface" },
  { name: "cinema", className: "bg-cinema" },
];

const accentTokens = [
  { name: "saffron", className: "bg-saffron text-on-saffron" },
  { name: "saffron-soft", className: "bg-saffron-soft text-saffron-ink" },
  { name: "green", className: "bg-green text-on-green" },
  { name: "green-soft", className: "bg-green-soft text-green-ink" },
];

export default function DesignSystemPage() {
  return (
    <main className="py-16">
      <Container className="max-w-5xl">
        <header className="mb-12 flex items-start justify-between gap-6">
          <div>
            <Eyebrow className="mb-4">Setup check</Eyebrow>
            <h1 className="font-display text-5xl text-ink md:text-6xl">
              Practice with <em className="italic">devotion</em>
            </h1>
            <p className="mt-4 max-w-prose text-lg text-muted">
              If this heading is a serif, the body text is Figtree, and the
              swatches below change with the toggle, the design system is wired
              correctly.
            </p>
          </div>
          <ThemeToggle />
        </header>

        <section className="mb-10">
          <h2 className="mb-4 font-body text-xl font-semibold text-ink">Surfaces</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {surfaceTokens.map((token) => (
              <div
                key={token.name}
                className="overflow-hidden rounded-xl border border-line"
              >
                <div className={`${token.className} h-20`} />
                <p className="bg-surface px-3 py-2 font-mono text-xs text-faint">
                  {token.name}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-10">
          <h2 className="mb-4 font-body text-xl font-semibold text-ink">Accents</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {accentTokens.map((token) => (
              <div
                key={token.name}
                className={`${token.className} grid h-20 place-items-center rounded-xl text-sm font-bold`}
              >
                {token.name}
              </div>
            ))}
          </div>
        </section>

        <section className="mb-10">
          <h2 className="mb-4 font-body text-xl font-semibold text-ink">Text</h2>
          <Card className="space-y-2">
            <p className="text-ink">text-ink — headings and primary copy</p>
            <p className="text-muted">text-muted — body copy and descriptions</p>
            <p className="text-faint">text-faint — captions and metadata</p>
            <p className="font-semibold text-saffron-ink">
              text-saffron-ink — accent text, readable on light
            </p>
          </Card>
        </section>

        <section className="mb-10">
          <h2 className="mb-4 font-body text-xl font-semibold text-ink">Buttons</h2>
          <div className="flex flex-wrap gap-4">
            <Button variant="primary">Start your practice</Button>
            <Button variant="secondary">Chat on WhatsApp</Button>
            <Button variant="outline">Watch a demo</Button>
          </div>
        </section>

        <section className="rounded-xl bg-cinema p-6">
          <Button variant="onCinema">On a video surface</Button>
        </section>
      </Container>
    </main>
  );
}
