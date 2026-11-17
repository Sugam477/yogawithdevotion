import { ExternalLink, ShoppingBag } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { FramedImage } from "@/components/ui/FramedImage";
import type { StudioEssential } from "@/lib/validations/content";

export function StudioEssentialCard({ product }: { product: StudioEssential }) {
  return (
    <Card className="group relative flex h-full flex-col overflow-hidden p-0 hover-lift">
      <div className="relative aspect-square overflow-hidden bg-sand">
        {product.imageSource ? (
          <FramedImage
            src={product.imageSource}
            alt={product.imageAlternativeText}
            sizes="(min-width: 1280px) 288px, (min-width: 640px) 33vw, 50vw"
            framing={product.imageFraming}
            className="hover-zoom"
          />
        ) : (
          <span className="grid h-full place-items-center text-saffron-ink">
            <ShoppingBag size={36} aria-hidden />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <h3 className="font-semibold tracking-tight text-ink md:text-lg">{product.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{product.description}</p>
        {/* rel="sponsored" tells search engines this is a paid link (Google's affiliate guidance). */}
        <a
          href={product.affiliateUrl}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-saffron-ink after:absolute after:inset-0 after:rounded-xl group-hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
        >
          {product.retailerName ? `View on ${product.retailerName}` : "View product"}
          <ExternalLink size={14} aria-hidden />
          <span className="sr-only">: {product.title} (affiliate link, opens in a new tab)</span>
        </a>
      </div>
    </Card>
  );
}
