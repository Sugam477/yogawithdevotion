const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;

function toHoursAndMinutes(durationSeconds: number) {
  const totalMinutes = Math.round(durationSeconds / SECONDS_PER_MINUTE);
  return { hours: Math.floor(totalMinutes / MINUTES_PER_HOUR), minutes: totalMinutes % MINUTES_PER_HOUR };
}

/** 4800 → "1 h 20 min"; 2700 → "45 min". */
export function formatDuration(durationSeconds: number): string {
  const { hours, minutes } = toHoursAndMinutes(durationSeconds);
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}

/** 4800 → "PT1H20M", the ISO 8601 form structured data expects. */
export function formatIsoDuration(durationSeconds: number): string {
  const { hours, minutes } = toHoursAndMinutes(durationSeconds);
  return `PT${hours > 0 ? `${hours}H` : ""}${minutes}M`;
}
