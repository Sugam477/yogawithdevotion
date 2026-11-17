import { Clock } from "lucide-react";
import { BuyButton } from "@/components/marketing/BuyButton";
import { Card } from "@/components/ui/Card";
import { formatInrAndUsd } from "@/lib/money";
import type { PublicSessionType } from "@/lib/queries/session-types";

export type SessionTypeCardData = {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  priceLabel: string;
};

export function toSessionTypeCardData(sessionType: PublicSessionType): SessionTypeCardData {
  return {
    id: sessionType.id,
    title: sessionType.title,
    description: sessionType.description,
    durationMinutes: sessionType.durationMinutes,
    priceLabel: formatInrAndUsd(sessionType.priceInPaise, sessionType.priceInCents),
  };
}

/** One paid session on the home and /book pages: pay first, then the student picks a time in Cal.com. */
export function SessionTypeCard({ sessionType }: { sessionType: SessionTypeCardData }) {
  return (
    <Card className="flex h-full w-full flex-col p-7 hover-lift">
      <h3 className="text-xl font-semibold tracking-tight text-ink">{sessionType.title}</h3>
      <p className="mt-2 flex items-center gap-2 text-sm text-muted">
        <Clock size={16} aria-hidden /> {sessionType.durationMinutes} min · online
      </p>
      <p className="mt-4 flex-1 leading-relaxed text-muted">{sessionType.description}</p>
      <p className="mt-6 text-lg font-semibold text-ink">{sessionType.priceLabel}</p>
      <div className="mt-4">
        <BuyButton productType="session" productId={sessionType.id} label="Pay and choose a time" />
      </div>
    </Card>
  );
}
