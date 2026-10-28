import type { SessionTypeFormValues } from "@/components/admin/sessions/SessionTypeForm";
import { formatMinorUnitsForInput } from "@/lib/money";

type StoredSessionType = {
  title: string;
  slug: string;
  description: string;
  durationMinutes: number;
  priceInPaise: number;
  priceInCents: number;
  calEventSlug: string;
};

export const emptySessionTypeFormValues: SessionTypeFormValues = {
  title: "",
  slug: "",
  description: "",
  durationMinutes: "60",
  priceInr: "",
  priceUsd: "",
  calEventSlug: "",
};

/** Stored paise and cents back into the "1500" the admin edits. */
export function toSessionTypeFormValues(sessionType: StoredSessionType): SessionTypeFormValues {
  return {
    title: sessionType.title,
    slug: sessionType.slug,
    description: sessionType.description,
    durationMinutes: String(sessionType.durationMinutes),
    priceInr: formatMinorUnitsForInput(sessionType.priceInPaise),
    priceUsd: formatMinorUnitsForInput(sessionType.priceInCents),
    calEventSlug: sessionType.calEventSlug,
  };
}
