"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ErrorState } from "@/components/ui/query-state";
import { formatCurrency, formatNumber, parseNumberInput } from "@/lib/format";
import { useSimulateCapitalPlanMutation } from "@/hooks/use-capital";

export function CapitalPlanner() {
  const [deposit, setDeposit] = useState("100000");
  const [target, setTarget] = useState("1000000");
  const [days, setDays] = useState("365");
  const [returnPct, setReturnPct] = useState("2");
  const simulate = useSimulateCapitalPlanMutation();

  const depositValue = parseNumberInput(deposit);
  const targetValue = parseNumberInput(target);
  const daysValue = parseNumberInput(days);
  const returnValue = parseNumberInput(returnPct);

  const isValid =
    depositValue !== null && depositValue > 0 &&
    targetValue !== null && targetValue > depositValue &&
    daysValue !== null && daysValue >= 1 &&
    (returnPct.trim() === "" || (returnValue !== null && returnValue > 0));

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValid || depositValue === null || targetValue === null || daysValue === null) return;
    simulate.mutate({
      deposit_amount: depositValue,
      target_amount: targetValue,
      duration_days: Math.floor(daysValue),
      ...(returnValue !== null ? { assumed_net_return_per_trade_pct: returnValue } : {}),
    });
  }

  const result = simulate.data;

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Capital Plan</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={submit}>
            <label className="grid gap-1 text-xs text-zinc-400">
              Starting capital
              <Input type="number" step="any" value={deposit} onChange={(event) => setDeposit(event.target.value)} required />
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Target capital
              <Input type="number" step="any" value={target} onChange={(event) => setTarget(event.target.value)} required />
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Duration (days)
              <Input type="number" step="1" min="1" value={days} onChange={(event) => setDays(event.target.value)} required />
            </label>
            <label className="grid gap-1 text-xs text-zinc-400">
              Assumed net return per trade (%)
              <Input type="number" step="any" min="0" value={returnPct} onChange={(event) => setReturnPct(event.target.value)} />
            </label>
            {!isValid ? (
              <p className="text-xs text-zinc-500">Target must be greater than starting capital, and duration must be at least 1 day.</p>
            ) : null}
            {simulate.isError ? <ErrorState error={simulate.error} /> : null}
            <Button type="submit" className="w-full" disabled={!isValid || simulate.isPending}>
              {simulate.isPending ? "Calculating..." : "Run Simulation"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Result</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm text-zinc-300">
          {!result ? (
            <p className="text-zinc-400">Run a simulation to see the required growth and trade count.</p>
          ) : (
            <>
              <p>Required growth: {formatNumber(result.required_growth_pct, 2)}%</p>
              <p>Required daily growth: {formatNumber(result.required_daily_growth_pct, 4)}%</p>
              <p>Required trades: {result.required_trades.toLocaleString()}</p>
              <p>Trades per day: {formatNumber(result.required_trades_per_day, 2)}</p>
              <p>Feasibility: {result.feasibility.replace("_", " ")}</p>
              <p className="text-xs text-zinc-500">Target {formatCurrency(result.target_amount)} from {formatCurrency(result.deposit_amount)}.</p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
