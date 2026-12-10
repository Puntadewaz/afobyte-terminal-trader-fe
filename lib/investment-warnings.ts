import { ASSET_CLASS_LABELS, type DataWarning } from "@/services/api/investment";

const MARKET_LABELS: Record<string, string> = {
  crypto: "crypto",
  us_stock: "US stock",
  idx_stock: "IDX stock",
};

function label(warning: DataWarning): string {
  const market = warning.market ? MARKET_LABELS[warning.market] ?? warning.market : "";
  return warning.symbol ? `${warning.symbol}${market ? ` (${market})` : ""}` : "a holding";
}

/** Turns a backend warning code into a sentence the user can act on. Unknown codes are shown, not hidden. */
export function describeWarning(warning: DataWarning): string {
  switch (warning.code) {
    case "NO_DEPOSIT":
      return "No deposit is recorded yet. Record one so returns can be calculated.";
    case "NEGATIVE_CASH":
      return "Cash balance is negative. A deposit or a sale may be missing from the ledger.";
    case "NO_DAILY_SERIES":
      return `No daily price source for ${label(warning)}. It is valued at the last buy or sell price.`;
    case "PARTIAL_DAILY_SERIES":
      return `Daily prices for ${label(warning)} start on ${warning.series_from ?? "a later date"}. Earlier days use transaction prices.`;
    case "BENCHMARK_PRICE_UNAVAILABLE":
      return `The benchmark could not be loaded${warning.reason ? ` (${warning.reason})` : ""}. Its comparison is hidden.`;
    case "NO_TARGETS":
      return "No allocation targets are set yet. Set them to see deviations and buy suggestions.";
    default:
      return `Data warning: ${warning.code}.`;
  }
}

export function assetClassLabel(assetClass: string): string {
  return ASSET_CLASS_LABELS[assetClass as keyof typeof ASSET_CLASS_LABELS] ?? assetClass;
}
