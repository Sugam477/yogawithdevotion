import { ArrowRight, FileText } from "lucide-react";
import Link from "next/link";
import { PriceTag } from "@/components/marketing/PriceTag";
import { FramedImage } from "@/components/ui/FramedImage";
import { Card } from "@/components/ui/Card";

export type PdfProgramCardData = {
  slug: string;
  title: string;
  summary: string;
  priceLabel: string;
  compareAtLabel: string | null;
  coverImageUrl: string | null;
  coverImageFraming: string | null;
};

export function PdfProgramCard({ pdfProgram }: { pdfProgram: PdfProgramCardData }) {
  return (
    <Card className="group relative flex h-full flex-col overflow-hidden p-0 hover-lift">
      <div className="relative aspect-[3/4] bg-sand">
        {pdfProgram.coverImageUrl ? (
          <FramedImage
            src={pdfProgram.coverImageUrl}
            alt=""
            sizes="(min-width: 1280px) 440px, (min-width: 640px) 50vw, 100vw"
            framing={pdfProgram.coverImageFraming}
            className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <span className="grid h-full place-items-center text-saffron-ink">
            <FileText size={40} aria-hidden />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-7">
        <h2 className="text-xl font-semibold tracking-tight text-ink">
          {/* The stretched link makes the whole card clickable with one link for screen readers. */}
          <Link
            href={`/pdf-programs/${pdfProgram.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
          >
            {pdfProgram.title}
          </Link>
        </h2>
        <p className="mt-3 flex-1 leading-relaxed text-muted">{pdfProgram.summary}</p>
        <div className="mt-6 flex items-center justify-between gap-4">
          <PriceTag priceLabel={pdfProgram.priceLabel} compareAtLabel={pdfProgram.compareAtLabel} />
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
