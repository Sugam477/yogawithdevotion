/*
 * Money is stored as whole numbers in the smallest unit — paise for INR, cents
 * for USD — and never as a float (CLAUDE.md rule 6). These helpers are the only
 * place that converts between what the admin types ("1,499.50") and what is stored.
 */

const MINOR_UNITS_PER_MAJOR_UNIT = 100;
// ₹99,99,999.99 — far above any course price, and safely inside a 32-bit Int column.
const MAXIMUM_MAJOR_UNITS = 9_999_999;
const PRICE_INPUT_PATTERN = /^(\d{1,7})(?:\.(\d{1,2}))?$/;

/**
 * "1,499.5" → 149950. Parses the digits as text, so no floating-point rounding
 * can creep in. Returns null for anything that isn't a plain amount.
 */
export function parsePriceToMinorUnits(priceInput: string): number | null {
  const normalisedInput = priceInput.replace(/[,\s]/g, "");
  const match = PRICE_INPUT_PATTERN.exec(normalisedInput);
  if (!match) return null;

  const majorUnits = Number(match[1]);
  if (majorUnits > MAXIMUM_MAJOR_UNITS) return null;
  const minorUnits = Number((match[2] ?? "").padEnd(2, "0"));
  return majorUnits * MINOR_UNITS_PER_MAJOR_UNIT + minorUnits;
}

/** 149950 → "1499.50", for pre-filling an edit form. 149900 → "1499". */
export function formatMinorUnitsForInput(amountInMinorUnits: number): string {
  const majorUnits = Math.floor(amountInMinorUnits / MINOR_UNITS_PER_MAJOR_UNIT);
  const minorUnits = amountInMinorUnits % MINOR_UNITS_PER_MAJOR_UNIT;
  return minorUnits === 0 ? String(majorUnits) : `${majorUnits}.${String(minorUnits).padStart(2, "0")}`;
}

function createCurrencyFormatters(locale: string, currency: string) {
  return {
    wholeAmount: new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }),
    fractionalAmount: new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 }),
  };
}

const inrFormatters = createCurrencyFormatters("en-IN", "INR");
const usdFormatters = createCurrencyFormatters("en-US", "USD");

// "₹1,499" for whole amounts, "₹1,499.50" otherwise — never "₹1,499.5".
function formatMinorUnits(
  amountInMinorUnits: number,
  formatters: ReturnType<typeof createCurrencyFormatters>,
): string {
  const isWholeAmount = amountInMinorUnits % MINOR_UNITS_PER_MAJOR_UNIT === 0;
  const formatter = isWholeAmount ? formatters.wholeAmount : formatters.fractionalAmount;
  return formatter.format(amountInMinorUnits / MINOR_UNITS_PER_MAJOR_UNIT);
}

/** 149900 → "₹1,499". Formatting only — never do arithmetic on the result. */
export function formatInr(amountInPaise: number): string {
  return formatMinorUnits(amountInPaise, inrFormatters);
}

/** 1900 → "$19". */
export function formatUsd(amountInCents: number): string {
  return formatMinorUnits(amountInCents, usdFormatters);
}

/** 49900 and 900 → "₹499 · $9": the same price in both currencies, for listings. */
export function formatInrAndUsd(amountInPaise: number, amountInCents: number): string {
  return `${formatInr(amountInPaise)} · ${formatUsd(amountInCents)}`;
}

type ProductPrices = {
  priceInPaise: number;
  priceInCents: number;
  compareAtInPaise: number | null;
  compareAtInCents: number | null;
};

/** The price and the crossed-out original, ready to show. Shared by courses and PDF programs. */
export function formatProductPriceLabels(prices: ProductPrices) {
  const compareAtParts = [
    prices.compareAtInPaise === null ? null : formatInr(prices.compareAtInPaise),
    prices.compareAtInCents === null ? null : formatUsd(prices.compareAtInCents),
  ].filter((part) => part !== null);

  return {
    priceLabel: formatInrAndUsd(prices.priceInPaise, prices.priceInCents),
    compareAtLabel: compareAtParts.length > 0 ? compareAtParts.join(" · ") : null,
  };
}
