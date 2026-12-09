"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/query-state";
import { MARKET_OPTIONS } from "@/constants/markets";
import { formatCurrency, formatDateTime, formatNumber, formatPercent, parseNumberInput } from "@/lib/format";
import { useJournalQuery, useJournalStatsQuery, useSaveJournalMutation } from "@/hooks/use-journal";
import type { JournalEntryInput } from "@/services/api/journal";
import type { Market } from "@/services/api/portfolio";

const EMPTY_FORM = {
  symbol: "",
  market: "crypto" as Market,
  side: "long",
  entryPrice: "",
  exitPrice: "",
  size: "",
  notes: "",
};

export function JournalPanel() {
  const journal = useJournalQuery();
  const stats = useJournalStatsQuery();
  const save = useSaveJournalMutation();
  const [form, setForm] = useState(EMPTY_FORM);

  const entry = parseNumberInput(form.entryPrice);
  const exit = parseNumberInput(form.exitPrice);
  const size = parseNumberInput(form.size);
  const isValid = form.symbol.trim() !== "" && entry !== null && entry > 0 && exit !== null && exit > 0;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValid || entry === null || exit === null) return;

    const direction = form.side === "short" ? -1 : 1;
    const payload: JournalEntryInput = {
      symbol: form.symbol.trim().toUpperCase(),
      market: form.market,
      side: form.side,
      entry_price: entry,
      exit_price: exit,
      size: size ?? undefined,
      pnl: size !== null ? direction * (exit - entry) * size : undefined,
      notes: form.notes.trim() || undefined,
    };

    save.mutate(payload, { onSuccess: () => setForm(EMPTY_FORM) });
  }

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Journal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {journal.isPending ? (
            <LoadingState rows={3} label="Loading journal" />
          ) : journal.isError ? (
            <ErrorState error={journal.error} onRetry={() => journal.refetch()} />
          ) : (journal.data ?? []).length === 0 ? (
            <EmptyState>No journal entries yet.</EmptyState>
          ) : (
            journal.data?.map((row) => (
              <div key={row.id} className="rounded-md border border-zinc-800 p-3">
                <p className="text-sm font-medium text-zinc-100">{row.symbol ?? "-"} {row.side ? `(${row.side})` : ""}</p>
                <p className="text-xs text-zinc-400">
                  In {row.entry_price !== null ? formatNumber(row.entry_price) : "-"} / Out {row.exit_price !== null ? formatNumber(row.exit_price) : "-"}
                  {row.pnl !== null ? ` / PnL ${formatCurrency(row.pnl)}` : ""}
                </p>
                {row.notes ? <p className="text-xs text-zinc-300">{row.notes}</p> : null}
                <p className="text-xs text-zinc-500">{formatDateTime(row.created_at)}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm text-zinc-300">
            {stats.isPending ? (
              <LoadingState rows={3} label="Loading stats" />
            ) : stats.isError ? (
              <ErrorState error={stats.error} onRetry={() => stats.refetch()} />
            ) : (
              <>
                <p>Total entries: {stats.data.total_trades}</p>
                <p>Win rate: {formatPercent(stats.data.winrate)}</p>
                <p>Average RR: {formatNumber(stats.data.average_rr, 2)}</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Add Entry</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={submit}>
              <label className="grid gap-1 text-xs text-zinc-400">
                Symbol
                <Input value={form.symbol} onChange={(event) => setForm((prev) => ({ ...prev, symbol: event.target.value }))} required />
              </label>
              <label className="grid gap-1 text-xs text-zinc-400">
                Market
                <Select value={form.market} onChange={(event) => setForm((prev) => ({ ...prev, market: event.target.value as Market }))}>
                  {MARKET_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </Select>
              </label>
              <label className="grid gap-1 text-xs text-zinc-400">
                Side
                <Select value={form.side} onChange={(event) => setForm((prev) => ({ ...prev, side: event.target.value }))}>
                  <option value="long">Long</option>
                  <option value="short">Short</option>
                </Select>
              </label>
              <label className="grid gap-1 text-xs text-zinc-400">
                Entry price
                <Input type="number" step="any" value={form.entryPrice} onChange={(event) => setForm((prev) => ({ ...prev, entryPrice: event.target.value }))} required />
              </label>
              <label className="grid gap-1 text-xs text-zinc-400">
                Exit price
                <Input type="number" step="any" value={form.exitPrice} onChange={(event) => setForm((prev) => ({ ...prev, exitPrice: event.target.value }))} required />
              </label>
              <label className="grid gap-1 text-xs text-zinc-400">
                Size (optional, enables PnL)
                <Input type="number" step="any" value={form.size} onChange={(event) => setForm((prev) => ({ ...prev, size: event.target.value }))} />
              </label>
              <label className="grid gap-1 text-xs text-zinc-400">
                Notes
                <Input value={form.notes} onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))} />
              </label>
              {save.isError ? <ErrorState error={save.error} /> : null}
              <Button type="submit" className="w-full" disabled={!isValid || save.isPending}>
                {save.isPending ? "Saving..." : "Save Entry"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
