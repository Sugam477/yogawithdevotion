import type { EventFormValues } from "@/components/admin/events/EventForm";
import type { EventKind } from "@/generated/prisma/enums";
import { formatForDateTimeInput } from "@/lib/events";
import { formatMinorUnitsForInput } from "@/lib/money";

type StoredEvent = {
  kind: EventKind;
  title: string;
  description: string;
  startsAt: Date;
  endsAt: Date;
  isOnline: boolean;
  location: string;
  priceInPaise: number | null;
  priceInCents: number | null;
  registrationUrl: string | null;
  imageUrl: string | null;
  imageFraming: string | null;
};

export const emptyEventFormValues: EventFormValues = {
  kind: "WORKSHOP",
  title: "",
  description: "",
  startsAt: "",
  endsAt: "",
  isOnline: false,
  location: "",
  priceInr: "",
  priceUsd: "",
  registrationUrl: "",
  imageUrl: "",
  imageFraming: "",
};

/** Stored UTC times, paise and cents back into what the admin edits. */
export function toEventFormValues(event: StoredEvent): EventFormValues {
  return {
    kind: event.kind,
    title: event.title,
    description: event.description,
    startsAt: formatForDateTimeInput(event.startsAt),
    endsAt: formatForDateTimeInput(event.endsAt),
    isOnline: event.isOnline,
    location: event.location,
    priceInr: event.priceInPaise === null ? "" : formatMinorUnitsForInput(event.priceInPaise),
    priceUsd: event.priceInCents === null ? "" : formatMinorUnitsForInput(event.priceInCents),
    registrationUrl: event.registrationUrl ?? "",
    imageUrl: event.imageUrl ?? "",
    imageFraming: event.imageFraming ?? "",
  };
}
