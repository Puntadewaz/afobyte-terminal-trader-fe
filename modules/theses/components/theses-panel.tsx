"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/query-state";
import { TBody, TD, TH, THead, Table } from "@/components/ui/table";
import { formatCurrency, formatNumber } from "@/lib/format";
import {
  useCreateThesisMutation,
  usePendingBuysQuery,
  useReviewThesisMutation,
  useThesesQuery,
} from "@/hooks/use-investment";
import type { PendingBuy, Thesis } from "@/services/api/investment";

const TEXTAREA_CLASS =
  "w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 outline-none ring-cyan-500 placeholder:text-zinc-500 focus:ring-2";

function dateOnly(iso: string): string {
  return iso.slice(0, 10);
}

export function ThesesPanel() {
  const dueQuery = useThesesQuery({ dueOnly: true });
  const allQuery = useThesesQuery();
  const pendingQuery = usePendingBuysQuery();

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <div className="space-y-4 xl:col-span-2">
        <DueReviews query={dueQuery} />
        <AllTheses query={allQuery} />
      </div>
      <PendingPurchases query={pendingQuery} />
    </div>
  );
}

type Query<T> = {
  isPending: boolean;
  isError: boolean;
  error: unknown;
  data: T | undefined;
  refetch: () => unknown;
};

function DueReviews({ query }: { query: Query<Thesis[]> }) {
  const review = useReviewThesisMutation();
  const [notes, setNotes] = useState<Record<number, string>>({});
  const items = query.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Needs review ({items.length})</CardTitle>
        <Badge variant={items.length > 0 ? "warning" : "neutral"}>Review</Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        {query.isPending ? (
          <LoadingState rows={2} label="Loading reviews" />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState>Nothing is due. Each thesis is reviewed on its date.</EmptyState>
        ) : (
          items.map((thesis) => (
            <article key={thesis.id} className="space-y-2 rounded-md border border-zinc-800 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-zinc-100">{thesis.symbol}</span>
                <span className="text-xs text-zinc-400">
                  Bought {dateOnly(thesis.txn_time)} · Review due {thesis.review_due_date}
                </span>
              </div>
              <p className="text-xs text-zinc-300">
                <span className="text-zinc-500">Reason:</span> {thesis.reason}
              </p>
              <p className="text-xs text-zinc-300">
                <span className="text-zinc-500">Thesis breaks if:</span> {thesis.invalidation_condition}
              </p>
              <div className="flex flex-wrap items-end gap-2">
                <label className="grid flex-1 gap-1 text-xs text-zinc-400">
                  Review note
                  <Input
                    value={notes[thesis.id] ?? ""}
                    maxLength={1000}
                    placeholder="Still valid? What changed?"
                    onChange={(event) => setNotes({ ...notes, [thesis.id]: event.target.value })}
                  />
                </label>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={review.isPending}
                  onClick={() =>
                    review.mutate(
                      { id: thesis.id, note: notes[thesis.id] ?? "" },
                      { onSuccess: () => setNotes({ ...notes, [thesis.id]: "" }) },
                    )
                  }
                >
                  Mark reviewed
                </Button>
              </div>
            </article>
          ))
        )}
        {review.isError ? <ErrorState error={review.error} /> : null}
      </CardContent>
    </Card>
  );
}

function AllTheses({ query }: { query: Query<Thesis[]> }) {
  const items = query.data ?? [];
  return (
    <Card>
      <CardHeader>
        <CardTitle>All theses ({items.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {query.isPending ? (
          <LoadingState rows={3} label="Loading theses" />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState>No theses yet. Write one for a purchase on the right.</EmptyState>
        ) : (
          <Table>
            <THead>
              <tr>
                <TH>Symbol</TH>
                <TH>Bought</TH>
                <TH>Amount</TH>
                <TH>Review every</TH>
                <TH>Next review</TH>
                <TH>Last reviewed</TH>
              </tr>
            </THead>
            <TBody>
              {items.map((thesis) => (
                <tr key={thesis.id}>
                  <TD>{thesis.symbol}</TD>
                  <TD>{dateOnly(thesis.txn_time)}</TD>
                  <TD>{formatCurrency(thesis.amount)}</TD>
                  <TD>{thesis.review_after_months} months</TD>
                  <TD className={thesis.is_due ? "text-amber-300" : undefined}>{thesis.review_due_date}</TD>
                  <TD>{thesis.last_reviewed_at ? dateOnly(thesis.last_reviewed_at) : "—"}</TD>
                </tr>
              ))}
            </TBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function PendingPurchases({ query }: { query: Query<PendingBuy[]> }) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const items = query.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Purchases without a thesis ({items.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {query.isPending ? (
          <LoadingState rows={3} label="Loading purchases" />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState>Every purchase has a thesis.</EmptyState>
        ) : (
          items.map((buy) => (
            <div key={buy.id} className="space-y-2 rounded-md border border-zinc-800 p-3">
              <div className="flex items-center justify-between text-xs text-zinc-300">
                <span>
                  {buy.symbol} · {dateOnly(buy.txn_time)}
                </span>
                <span>
                  {buy.quantity !== null ? `${formatNumber(buy.quantity)} @ ` : ""}
                  {formatCurrency(buy.amount)}
                </span>
              </div>
              {selectedId === buy.id ? (
                <ThesisForm
                  buy={buy}
                  onDone={() => setSelectedId(null)}
                  onCancel={() => setSelectedId(null)}
                />
              ) : (
                <Button variant="outline" size="sm" onClick={() => setSelectedId(buy.id)}>
                  Write thesis
                </Button>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function ThesisForm({ buy, onDone, onCancel }: { buy: PendingBuy; onDone: () => void; onCancel: () => void }) {
  const create = useCreateThesisMutation();
  const [reason, setReason] = useState("");
  const [invalidation, setInvalidation] = useState("");
  const [months, setMonths] = useState<"3" | "6">("3");

  const valid = reason.trim() !== "" && invalidation.trim() !== "";

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid) return;
    create.mutate(
      {
        transaction_id: buy.id,
        reason: reason.trim(),
        invalidation_condition: invalidation.trim(),
        review_after_months: months === "6" ? 6 : 3,
      },
      { onSuccess: onDone },
    );
  }

  return (
    <form className="space-y-2" onSubmit={submit}>
      <label className="grid gap-1 text-xs text-zinc-400">
        Why are you buying?
        <textarea
          className={TEXTAREA_CLASS}
          rows={3}
          maxLength={2000}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          required
        />
      </label>
      <label className="grid gap-1 text-xs text-zinc-400">
        What would prove the thesis wrong?
        <textarea
          className={TEXTAREA_CLASS}
          rows={2}
          maxLength={1000}
          value={invalidation}
          onChange={(event) => setInvalidation(event.target.value)}
          required
        />
      </label>
      <label className="grid max-w-[12rem] gap-1 text-xs text-zinc-400">
        Review after
        <Select value={months} onChange={(event) => setMonths(event.target.value as "3" | "6")}>
          <option value="3">3 months</option>
          <option value="6">6 months</option>
        </Select>
      </label>
      {create.isError ? <ErrorState error={create.error} /> : null}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!valid || create.isPending}>
          {create.isPending ? "Saving..." : "Save thesis"}
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
