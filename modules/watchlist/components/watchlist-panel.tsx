"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/query-state";
import { MARKET_OPTIONS } from "@/constants/markets";
import { useAddWatchlistMutation, useRemoveWatchlistMutation, useWatchlistQuery } from "@/hooks/use-watchlist";
import type { Market } from "@/services/api/portfolio";

export function WatchlistPanel() {
  const watchlist = useWatchlistQuery();
  const addItem = useAddWatchlistMutation();
  const removeItem = useRemoveWatchlistMutation();

  const [symbol, setSymbol] = useState("");
  const [market, setMarket] = useState<Market>("crypto");

  const trimmed = symbol.trim();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!trimmed) return;
    addItem.mutate({ symbol: trimmed.toUpperCase(), market }, { onSuccess: () => setSymbol("") });
  }

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Watchlist</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {watchlist.isPending ? (
            <LoadingState rows={3} label="Loading watchlist" />
          ) : watchlist.isError ? (
            <ErrorState error={watchlist.error} onRetry={() => watchlist.refetch()} />
          ) : (watchlist.data ?? []).length === 0 ? (
            <EmptyState>Your watchlist is empty. Add a symbol with the form.</EmptyState>
          ) : (
            watchlist.data?.map((item) => (
              <div key={`${item.market}:${item.symbol}`} className="flex items-center justify-between gap-2 rounded-md border border-zinc-800 p-3">
                <div>
                  <p className="text-sm font-medium text-zinc-100">{item.symbol}</p>
                  <p className="text-xs text-zinc-500">{MARKET_OPTIONS.find((option) => option.value === item.market)?.label ?? item.market}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={removeItem.isPending}
                  onClick={() => removeItem.mutate({ symbol: item.symbol, market: item.market })}
                  aria-label={`Remove ${item.symbol} from watchlist`}
                >
                  Remove
                </Button>
              </div>
            ))
          )}
          {removeItem.isError ? <ErrorState error={removeItem.error} /> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add Symbol</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={submit}>
            <label className="grid gap-1 text-xs text-zinc-400">
              Symbol
              <Input value={symbol} onChange={(event) => setSymbol(event.target.value)} placeholder="ETH" required />
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Market
              <Select value={market} onChange={(event) => setMarket(event.target.value as Market)}>
                {MARKET_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </Select>
            </label>
            {addItem.isError ? <ErrorState error={addItem.error} /> : null}
            <Button type="submit" className="w-full" disabled={!trimmed || addItem.isPending}>
              {addItem.isPending ? "Adding..." : "Add to Watchlist"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
