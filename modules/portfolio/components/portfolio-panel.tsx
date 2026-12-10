"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/query-state";
import { formatDateTime, formatNumber, formatPercent, parseNumberInput } from "@/lib/format";
import { useMoneyFormatter } from "@/hooks/use-fx";
import { CsvImportPanel } from "@/modules/portfolio/components/csv-import-panel";
import {
  usePortfolioAnalyticsQuery,
  useSaveHoldingMutation,
  useSaveTransactionMutation,
  useTransactionsQuery,
} from "@/hooks/use-portfolio";
import { MARKET_OPTIONS } from "@/constants/markets";
import type { Market } from "@/services/api/portfolio";

const EMPTY_HOLDING = { symbol: "", market: "crypto" as Market, quantity: "", avgCost: "", lastPrice: "" };
const EMPTY_TXN = { symbol: "", market: "crypto" as Market, txnType: "buy", quantity: "", price: "", fee: "", amount: "", txnTime: "" };
const TRADE_OR_INCOME_TYPES = new Set(["buy", "sell", "dividend"]);

export function PortfolioPanel() {
  const analytics = usePortfolioAnalyticsQuery();
  const transactions = useTransactionsQuery();
  const saveHolding = useSaveHoldingMutation();
  const saveTxn = useSaveTransactionMutation();
  const money = useMoneyFormatter();

  const [holding, setHolding] = useState(EMPTY_HOLDING);
  const [txn, setTxn] = useState(EMPTY_TXN);

  const holdingQuantity = parseNumberInput(holding.quantity);
  const holdingAvgCost = parseNumberInput(holding.avgCost);
  const holdingLastPrice = parseNumberInput(holding.lastPrice);
  const isHoldingValid =
    holding.symbol.trim() !== "" &&
    holdingQuantity !== null && holdingQuantity > 0 &&
    holdingAvgCost !== null && holdingAvgCost > 0 &&
    (holding.lastPrice.trim() === "" || (holdingLastPrice !== null && holdingLastPrice > 0));

  const txnAmount = parseNumberInput(txn.amount);
  const txnQuantity = parseNumberInput(txn.quantity);
  const txnPrice = parseNumberInput(txn.price);
  // Same rules as the backend: symbol for trades and dividends, quantity and price for trades only.
  const needsSymbol = TRADE_OR_INCOME_TYPES.has(txn.txnType);
  const needsTradeDetails = txn.txnType === "buy" || txn.txnType === "sell";
  const isTxnValid =
    txn.txnTime !== "" &&
    txnAmount !== null && txnAmount >= 0 &&
    (!needsSymbol || txn.symbol.trim() !== "") &&
    (!needsTradeDetails || (txnQuantity !== null && txnQuantity > 0 && txnPrice !== null && txnPrice >= 0));

  function submitHolding(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isHoldingValid || holdingQuantity === null || holdingAvgCost === null) return;
    saveHolding.mutate(
      {
        symbol: holding.symbol.trim().toUpperCase(),
        market: holding.market,
        quantity: holdingQuantity,
        avg_cost: holdingAvgCost,
        ...(holdingLastPrice !== null ? { last_price: holdingLastPrice } : {}),
      },
      { onSuccess: () => setHolding(EMPTY_HOLDING) },
    );
  }

  function submitTxn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isTxnValid || txnAmount === null) return;
    saveTxn.mutate(
      {
        symbol: txn.symbol.trim().toUpperCase() || undefined,
        market: txn.symbol.trim() ? txn.market : undefined,
        txn_type: txn.txnType,
        quantity: parseNumberInput(txn.quantity) ?? undefined,
        price: parseNumberInput(txn.price) ?? undefined,
        fee: parseNumberInput(txn.fee) ?? undefined,
        amount: txnAmount,
        txn_time: new Date(txn.txnTime).toISOString(),
      },
      { onSuccess: () => setTxn(EMPTY_TXN) },
    );
  }

  const holdings = analytics.data?.holdings ?? [];
  const rateUnavailable = money.currency === "IDR" && money.rateQuery.isError;

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      {rateUnavailable ? (
        <p role="status" className="xl:col-span-3 rounded-md border border-amber-900/60 bg-amber-950/30 p-3 text-sm text-amber-300">
          The USD/IDR rate is unavailable right now, so IDR amounts show as “—”. Switch to USD or try again later.
        </p>
      ) : null}
      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Holdings</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {analytics.isPending ? (
            <LoadingState rows={4} label="Loading holdings" />
          ) : analytics.isError ? (
            <ErrorState error={analytics.error} onRetry={() => analytics.refetch()} />
          ) : holdings.length === 0 ? (
            <EmptyState>No holdings recorded yet. Add one with the form.</EmptyState>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-zinc-500">
                <tr className="border-b border-zinc-800">
                  <th className="px-2 py-2 text-left">Asset</th>
                  <th className="px-2 py-2 text-left">Allocation</th>
                  <th className="px-2 py-2 text-left">Avg Cost</th>
                  <th className="px-2 py-2 text-left">Last</th>
                  <th className="px-2 py-2 text-left">Qty</th>
                  <th className="px-2 py-2 text-left">Market Value</th>
                  <th className="px-2 py-2 text-left">Unrealized PnL</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((row) => (
                  <tr key={row.symbol} className="border-b border-zinc-900/60">
                    <td className="px-2 py-2 text-zinc-200">{row.symbol}</td>
                    <td className="px-2 py-2 text-zinc-300">{formatPercent(row.allocation_pct)}</td>
                    <td className="px-2 py-2 text-zinc-300">{money.format(row.avg_cost)}</td>
                    <td className="px-2 py-2 text-zinc-300">{money.format(row.last_price)}</td>
                    <td className="px-2 py-2 text-zinc-300">{formatNumber(row.quantity)}</td>
                    <td className="px-2 py-2 text-zinc-300">{money.format(row.market_value)}</td>
                    <td className="px-2 py-2 text-zinc-300">{money.format(row.unrealized_pnl)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Save Holding</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-zinc-500">Saving an existing symbol and market updates that holding.</p>
          <form className="space-y-3" onSubmit={submitHolding}>
            <label className="grid gap-1 text-xs text-zinc-400">
              Symbol
              <Input
                value={holding.symbol}
                onChange={(event) => setHolding((prev) => ({ ...prev, symbol: event.target.value }))}
                placeholder="BTC"
                required
              />
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Market
              <Select
                value={holding.market}
                onChange={(event) => setHolding((prev) => ({ ...prev, market: event.target.value as Market }))}
              >
                {MARKET_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </Select>
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Quantity
              <Input type="number" step="any" value={holding.quantity}
                onChange={(event) => setHolding((prev) => ({ ...prev, quantity: event.target.value }))} required />
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Average Cost
              <Input type="number" step="any" value={holding.avgCost}
                onChange={(event) => setHolding((prev) => ({ ...prev, avgCost: event.target.value }))} required />
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Last Price (optional)
              <Input type="number" step="any" value={holding.lastPrice}
                onChange={(event) => setHolding((prev) => ({ ...prev, lastPrice: event.target.value }))} />
            </label>
            {saveHolding.isError ? <ErrorState error={saveHolding.error} /> : null}
            <Button type="submit" className="w-full" disabled={!isHoldingValid || saveHolding.isPending}>
              {saveHolding.isPending ? "Saving..." : "Save Holding"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Transactions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {transactions.isPending ? (
            <LoadingState rows={3} label="Loading transactions" />
          ) : transactions.isError ? (
            <ErrorState error={transactions.error} onRetry={() => transactions.refetch()} />
          ) : (transactions.data ?? []).length === 0 ? (
            <EmptyState>No transactions recorded.</EmptyState>
          ) : (
            transactions.data?.map((row) => (
              <div key={row.id} className="rounded-md border border-zinc-800 p-3">
                <p className="text-sm font-medium text-zinc-100">
                  {row.txn_type}{row.symbol ? ` ${row.symbol}` : ""}
                </p>
                <p className="text-xs text-zinc-400">Amount {money.format(row.amount)}{row.fee ? ` / Fee ${money.format(row.fee)}` : ""}</p>
                <p className="text-xs text-zinc-500">{formatDateTime(row.txn_time)}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <CsvImportPanel />

      <Card>
        <CardHeader>
          <CardTitle>Record Transaction</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={submitTxn}>
            <label className="grid gap-1 text-xs text-zinc-400">
              Type
              <Select value={txn.txnType} onChange={(event) => setTxn((prev) => ({ ...prev, txnType: event.target.value }))}>
                <option value="buy">Buy</option>
                <option value="sell">Sell</option>
                <option value="dividend">Dividend</option>
                <option value="fee">Fee (broker, dividend tax, transfer)</option>
              </Select>
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Symbol (optional)
              <Input value={txn.symbol} onChange={(event) => setTxn((prev) => ({ ...prev, symbol: event.target.value }))} />
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Market
              <Select value={txn.market} onChange={(event) => setTxn((prev) => ({ ...prev, market: event.target.value as Market }))}>
                {MARKET_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </Select>
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Amount
              <Input type="number" step="any" value={txn.amount}
                onChange={(event) => setTxn((prev) => ({ ...prev, amount: event.target.value }))} required />
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Date and time
              <Input type="datetime-local" value={txn.txnTime}
                onChange={(event) => setTxn((prev) => ({ ...prev, txnTime: event.target.value }))} required />
            </label>
            {saveTxn.isError ? <ErrorState error={saveTxn.error} /> : null}
            <Button type="submit" className="w-full" disabled={!isTxnValid || saveTxn.isPending}>
              {saveTxn.isPending ? "Saving..." : "Save Transaction"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
