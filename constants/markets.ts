import type { Market } from "@/services/api/portfolio";

export const MARKET_OPTIONS: { value: Market; label: string }[] = [
  { value: "crypto", label: "Crypto" },
  { value: "us_stock", label: "US Stock" },
  { value: "idx_stock", label: "IDX Stock" },
];
