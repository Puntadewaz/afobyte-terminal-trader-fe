"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/query-state";
import { formatCurrency, formatDateTime, parseNumberInput } from "@/lib/format";
import { useBookkeepingEntriesQuery, useBookkeepingReportQuery, useSaveBookkeepingEntryMutation } from "@/hooks/use-bookkeeping";
import type { EntryType } from "@/services/api/bookkeeping";

const EMPTY_FORM = { entryType: "deposit" as EntryType, amount: "", fee: "", note: "", occurredAt: "" };

export function BookkeepingPanel() {
  const report = useBookkeepingReportQuery();
  const entries = useBookkeepingEntriesQuery();
  const save = useSaveBookkeepingEntryMutation();
  const [form, setForm] = useState(EMPTY_FORM);

  const amount = parseNumberInput(form.amount);
  const isValid = amount !== null && amount >= 0 && form.occurredAt !== "";

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValid || amount === null) return;
    save.mutate(
      {
        entry_type: form.entryType,
        amount,
        fee: parseNumberInput(form.fee) ?? undefined,
        note: form.note.trim() || undefined,
        occurred_at: new Date(form.occurredAt).toISOString(),
      },
      { onSuccess: () => setForm(EMPTY_FORM) },
    );
  }

  const totals = report.data?.totals;
  const net = totals ? totals.deposits - totals.withdrawals - totals.expenses - totals.fees : null;

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Net This Month</CardTitle>
        </CardHeader>
        <CardContent>
          {report.isPending ? (
            <LoadingState rows={2} label="Loading report" />
          ) : report.isError ? (
            <ErrorState error={report.error} onRetry={() => report.refetch()} />
          ) : (
            <p className="text-2xl font-semibold text-zinc-100">{formatCurrency(net ?? 0)}</p>
          )}
        </CardContent>
      </Card>

      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Monthly Totals</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-4">
          {report.isPending ? (
            <LoadingState rows={2} label="Loading totals" />
          ) : report.isError ? (
            <ErrorState error={report.error} onRetry={() => report.refetch()} />
          ) : totals ? (
            (
              [
                ["Deposits", totals.deposits],
                ["Withdrawals", totals.withdrawals],
                ["Expenses", totals.expenses],
                ["Fees", totals.fees],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="rounded-md border border-zinc-800 p-3">
                <p className="text-xs uppercase tracking-[0.12em] text-zinc-500">{label}</p>
                <p className="text-sm text-zinc-200">{formatCurrency(value)}</p>
              </div>
            ))
          ) : (
            <EmptyState>No monthly totals available.</EmptyState>
          )}
        </CardContent>
      </Card>

      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Entries</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {entries.isPending ? (
            <LoadingState rows={3} label="Loading entries" />
          ) : entries.isError ? (
            <ErrorState error={entries.error} onRetry={() => entries.refetch()} />
          ) : (entries.data ?? []).length === 0 ? (
            <EmptyState>No bookkeeping entries yet.</EmptyState>
          ) : (
            entries.data?.map((row) => (
              <div key={row.id} className="flex items-center justify-between gap-2 rounded-md border border-zinc-800 p-3 text-sm">
                <div>
                  <p className="capitalize text-zinc-200">{row.entry_type}</p>
                  <p className="text-xs text-zinc-500">{formatDateTime(row.occurred_at)}{row.note ? ` - ${row.note}` : ""}</p>
                </div>
                <p className="text-zinc-200">{formatCurrency(row.amount)}</p>
              </div>
            ))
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
              Type
              <Select value={form.entryType} onChange={(event) => setForm((prev) => ({ ...prev, entryType: event.target.value as EntryType }))}>
                <option value="deposit">Deposit</option>
                <option value="withdrawal">Withdrawal</option>
                <option value="expense">Expense</option>
              </Select>
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Amount
              <Input type="number" step="any" min="0" value={form.amount} onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))} required />
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Fee (optional)
              <Input type="number" step="any" min="0" value={form.fee} onChange={(event) => setForm((prev) => ({ ...prev, fee: event.target.value }))} />
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Date and time
              <Input type="datetime-local" value={form.occurredAt} onChange={(event) => setForm((prev) => ({ ...prev, occurredAt: event.target.value }))} required />
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Note
              <Input value={form.note} onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))} />
            </label>
            {save.isError ? <ErrorState error={save.error} /> : null}
            <Button type="submit" className="w-full" disabled={!isValid || save.isPending}>
              {save.isPending ? "Saving..." : "Save Entry"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
