import { http } from "@/services/api/http";
import type { Market } from "@/services/api/portfolio";

export interface WatchlistItem {
  symbol: string;
  market: Market;
  created_at?: string;
}

export function fetchWatchlist(): Promise<WatchlistItem[]> {
  return http<WatchlistItem[]>("/api/v1/watchlist");
}

export function addWatchlistItem(input: { symbol: string; market: Market }): Promise<WatchlistItem> {
  return http<WatchlistItem>("/api/v1/watchlist", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function removeWatchlistItem(item: { symbol: string; market: Market }): Promise<unknown> {
  const params = new URLSearchParams({ symbol: item.symbol, market: item.market });
  return http<unknown>(`/api/v1/watchlist?${params.toString()}`, { method: "DELETE" });
}
