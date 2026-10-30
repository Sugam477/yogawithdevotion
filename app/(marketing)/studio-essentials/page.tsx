import { Info } from "lucide-react";
import type { Metadata } from "next";
import { StudioEssentialCard } from "@/components/marketing/StudioEssentialCard";
import { BackLink } from "@/components/ui/BackLink";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getContentBlock } from "@/lib/queries/content-blocks";
import { baseOpenGraph, baseTwitter } from "@/lib/site-metadata";
import type { StudioEssential } from "@/lib/validations/content";

const PAGE_TITLE = "Studio essentials";
const PAGE_DESCRIPTION =
  "Yoga mats, props and sound healing instruments I use and recommend for a home practice.";
const UNCATEGORISED_HEADING = "More favourites";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/studio-essentials" },
  openGraph: { ...baseOpenGraph, title: PAGE_TITLE, description: PAGE_DESCRIPTION, url: "/studio-essentials" },
  twitter: { ...baseTwitter, title: PAGE_TITLE, description: PAGE_DESCRIPTION },
};

/** Groups in the order each category first appears, so the admin's ordering decides. */
function groupByCategory(products: StudioEssential[]) {
  const groups = new Map<string, StudioEssential[]>();
  for (const product of products) {
    const heading = product.category || UNCATEGORISED_HEADING;
    groups.set(heading, [...(groups.get(heading) ?? []), product]);
  }
  return [...groups.entries()].map(([heading, groupProducts]) => ({ heading, products: groupProducts }));
}

export default async function StudioEssentialsPage() {
  const content = await getContentBlock("shop.essentials");
  const categoryGroups = groupByCategory(content.items);
  const hasOneGroup = categoryGroups.length === 1;

  return (
    <section className="pb-16 pt-6 md:pb-24 md:pt-10">
      <Container>
        <BackLink href="/" label="Home" className="mb-8" />
        <SectionHeading
          headingLevel="h1"
          eyebrow="Studio essentials"
          title={
            <>
              What I <em className="italic">practise</em> with
            </>
          }
          description={content.introduction}
        />

        {content.items.length === 0 ? (
          <p className="mt-14 rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
            Recommendations are on their way. Check back soon.
          </p>
        ) : (
          <>
            <p className="mt-10 flex max-w-2xl items-start gap-3 rounded-xl border border-line bg-sand p-5 text-sm leading-relaxed text-muted">
              <Info size={18} className="mt-0.5 shrink-0 text-saffron-ink" aria-hidden />
              {content.disclosure}
            </p>

            {categoryGroups.map((group) => (
              <section key={group.heading} aria-label={group.heading} className="mt-14">
                {!hasOneGroup && <h2 className="mb-6 font-display text-3xl text-ink">{group.heading}</h2>}
                <ul className="grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                  {group.products.map((product, index) => (
                    // The same product may be listed twice, so its link alone isn't a unique key.
                    <li key={`${index}-${product.affiliateUrl}`}>
                      <StudioEssentialCard product={product} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </Container>
    </section>
  );
}
