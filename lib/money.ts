/**
 * Display-only currency conversion. The ledger is stored in USD (the backend BASE_CURRENCY); IDR is a view.
 * Rounding mirrors the backend (half away from zero) so the same figure reads the same on every screen.
 */

export type DisplayCurrency = "USD" | "IDR";

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function roundHalfUp(value: number, digits = 0): number {
  const factor = 10 ** digits;
  const scaled = Math.abs(value) * factor;
  // The small relative epsilon counters binary error, e.g. 2.675 stored as 2.67499999... must round to 2.68.
  const rounded = Math.floor(scaled + 0.5 + scaled * 1e-12);
  return (Math.sign(value) * rounded) / factor;
}

/** Converts a USD amount for display. Returns null when IDR is requested but no valid rate exists. */
export function toDisplayAmount(amountUsd: number, currency: DisplayCurrency, rate: number | null): number | null {
  if (currency === "USD") return amountUsd;
  if (rate === null || !Number.isFinite(rate) || rate <= 0) return null;
  return roundHalfUp(amountUsd * rate, 0);
}

export function formatMoney(amountUsd: number | null | undefined, currency: DisplayCurrency, rate: number | null): string {
  if (amountUsd === null || amountUsd === undefined || !Number.isFinite(amountUsd)) return "—";
  const amount = toDisplayAmount(amountUsd, currency, rate);
  if (amount === null) return "—";
  return currency === "USD" ? usdFormatter.format(amount) : idrFormatter.format(amount);
}
