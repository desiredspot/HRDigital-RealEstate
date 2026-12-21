/**
 * Display currencies. Listings are stored in USD; other currencies are converted with
 * these fixed reference rates (update them as needed). Shown as approximate.
 */
export const CURRENCIES = {
  USD: { rate: 1, locale: "en-US" },
  INR: { rate: 84, locale: "en-IN" },
  EUR: { rate: 0.92, locale: "de-DE" },
  GBP: { rate: 0.79, locale: "en-GB" },
} as const;
export type Currency = keyof typeof CURRENCIES;

export function toCurrency(c?: string): Currency {
  return c && c in CURRENCIES ? (c as Currency) : "USD";
}

export function formatPrice(usd: number, c: Currency, opts: { compact?: boolean } = {}) {
  const { rate, locale } = CURRENCIES[c];
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: c,
    maximumFractionDigits: 0,
    notation: opts.compact ? "compact" : "standard",
  }).format(usd * rate);
}
