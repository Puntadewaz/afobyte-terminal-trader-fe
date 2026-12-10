"use client";

import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchUsdIdrRate } from "@/services/api/fx";
import { formatMoney } from "@/lib/money";
import { useUiStore } from "@/stores/ui-store";

// The backend caches the daily rate for 24h; a 1h client staleTime avoids refetching on every tab switch.
const RATE_STALE_MS = 60 * 60 * 1000;

export function useUsdIdrRateQuery(enabled = true) {
  return useQuery({
    queryKey: ["fx", "usd-idr"],
    queryFn: fetchUsdIdrRate,
    staleTime: RATE_STALE_MS,
    enabled,
    retry: 1,
  });
}

/** Formats USD ledger amounts in the currency chosen in the topbar. */
export function useMoneyFormatter() {
  const currency = useUiStore((state) => state.displayCurrency);
  const rateQuery = useUsdIdrRateQuery(currency === "IDR");
  const rate = currency === "IDR" ? (rateQuery.data?.rate ?? null) : null;

  const format = useCallback(
    (amountUsd: number | null | undefined) => formatMoney(amountUsd, currency, rate),
    [currency, rate],
  );

  return {
    currency,
    format,
    rateQuery,
  };
}
