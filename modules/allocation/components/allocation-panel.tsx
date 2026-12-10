"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/query-state";
import { TBody, TD, TH, THead, Table } from "@/components/ui/table";
import { formatCurrency, formatPercent, parseNumberInput } from "@/lib/format";
import { assetClassLabel, describeWarning } from "@/lib/investment-warnings";
import {
  useAllocationQuery,
  useAllocationTargetsQuery,
  useSaveAllocationTargetsMutation,
} from "@/hooks/use-investment";
import { ASSET_CLASSES, type AllocationTarget, type AssetClass } from "@/services/api/investment";

type TargetDraft = Record<AssetClass, string>;

const TOLERANCE = 0.01;

function draftFrom(targets: AllocationTarget[] | undefined): TargetDraft {
  const byClass = new Map((targets ?? []).map((item) => [item.asset_class, String(item.target_pct)]));
  return {
    crypto: byClass.get("crypto") ?? "",
    us_stock: byClass.get("us_stock") ?? "",
    idx_stock: byClass.get("idx_stock") ?? "",
    cash: byClass.get("cash") ?? "",
  };
}

function signedPercent(value: number | null): string {
  if (value === null) return "—";
  return `${value > 0 ? "+" : ""}${formatPercent(value)}`;
}

export function AllocationPanel() {
  const targetsQuery = useAllocationTargetsQuery();
  const saveTargets = useSaveAllocationTargetsMutation();
  const [budgetInput, setBudgetInput] = useState("");
  // null means "no local edits yet": the form shows what the server has.
  const [draft, setDraft] = useState<TargetDraft | null>(null);

  const budget = parseNumberInput(budgetInput);
  const budgetValid = budgetInput.trim() === "" || (budget !== null && budget >= 0);
  const statusQuery = useAllocationQuery(budgetValid && budget !== null ? budget : undefined);

  const form = draft ?? draftFrom(targetsQuery.data);
  const parsed = ASSET_CLASSES.map((assetClass) => parseNumberInput(form[assetClass]));
  const targetsValid = parsed.every((value) => value !== null && value >= 0 && value <= 100);
  const sum = parsed.reduce<number>((total, value) => total + (value ?? 0), 0);
  const sumValid = targetsValid && Math.abs(sum - 100) <= TOLERANCE;

  function submitTargets(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sumValid) return;
    saveTargets.mutate(
      ASSET_CLASSES.map((assetClass, index) => ({ asset_class: assetClass, target_pct: parsed[index] ?? 0 })),
      { onSuccess: () => setDraft(null) },
    );
  }

  const status = statusQuery.data;

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <div className="space-y-4 xl:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Current vs target</CardTitle>
            <Badge variant="info">Ledger</Badge>
          </CardHeader>
          <CardContent>
            {statusQuery.isPending ? (
              <LoadingState rows={4} label="Loading allocation" />
            ) : statusQuery.isError ? (
              <ErrorState error={statusQuery.error} onRetry={() => statusQuery.refetch()} />
            ) : (
              <>
                <p className="mb-3 text-xs text-zinc-400">Total {formatCurrency(status?.total_value ?? 0)}</p>
                <Table>
                  <THead>
                    <tr>
                      <TH>Asset class</TH>
                      <TH className="text-right">Value</TH>
                      <TH className="text-right">Current</TH>
                      <TH className="text-right">Target</TH>
                      <TH className="text-right">Deviation</TH>
                    </tr>
                  </THead>
                  <TBody>
                    {(status?.classes ?? []).map((row) => (
                      <tr key={row.asset_class}>
                        <TD>{assetClassLabel(row.asset_class)}</TD>
                        <TD className="text-right">{formatCurrency(row.value)}</TD>
                        <TD className="text-right">{formatPercent(row.current_pct)}</TD>
                        <TD className="text-right">{row.target_pct === null ? "—" : formatPercent(row.target_pct)}</TD>
                        <TD className="text-right">{signedPercent(row.deviation_pct)}</TD>
                      </tr>
                    ))}
                  </TBody>
                </Table>
                {status && !status.has_targets ? (
                  <div className="mt-3">
                    <EmptyState>Set targets on the right to see deviations and buy suggestions.</EmptyState>
                  </div>
                ) : null}
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Buy suggestions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <label className="grid max-w-xs gap-1 text-xs text-zinc-400">
              Amount to allocate
              <Input
                type="number"
                step="any"
                min="0"
                inputMode="decimal"
                placeholder={status ? formatCurrency(status.budget) : "Default"}
                value={budgetInput}
                onChange={(event) => setBudgetInput(event.target.value)}
                aria-invalid={!budgetValid}
              />
            </label>
            <p className="text-xs text-zinc-500">
              Empty uses the cash above its own target ({status ? formatCurrency(status.budget) : "…"}). Suggestions only add
              to underweight classes. Nothing here recommends selling.
            </p>
            {!budgetValid ? <p className="text-xs text-red-300">Enter a number of 0 or more.</p> : null}
            {status && status.has_targets ? (
              <>
                <Table>
                  <THead>
                    <tr>
                      <TH>Asset class</TH>
                      <TH className="text-right">Suggested buy</TH>
                    </tr>
                  </THead>
                  <TBody>
                    {status.suggestions.map((row) => (
                      <tr key={row.asset_class}>
                        <TD>{assetClassLabel(row.asset_class)}</TD>
                        <TD className="text-right">{formatCurrency(row.buy_amount)}</TD>
                      </tr>
                    ))}
                  </TBody>
                </Table>
                <p className="text-xs text-zinc-400">
                  Not allocated: {formatCurrency(status.unallocated)}. It stays in cash.
                </p>
              </>
            ) : null}
          </CardContent>
        </Card>

        {status && status.warnings.length > 0 ? (
          <ul className="space-y-1 text-xs text-amber-300">
            {status.warnings.map((warning, index) => (
              <li key={`${warning.code}-${index}`}>{describeWarning(warning)}</li>
            ))}
          </ul>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Target allocation</CardTitle>
        </CardHeader>
        <CardContent>
          {targetsQuery.isPending ? (
            <LoadingState rows={4} label="Loading targets" />
          ) : targetsQuery.isError ? (
            <ErrorState error={targetsQuery.error} onRetry={() => targetsQuery.refetch()} />
          ) : (
            <form className="space-y-3" onSubmit={submitTargets}>
              {ASSET_CLASSES.map((assetClass) => (
                <label key={assetClass} className="grid gap-1 text-xs text-zinc-400">
                  {assetClassLabel(assetClass)} (%)
                  <Input
                    type="number"
                    step="any"
                    min="0"
                    max="100"
                    inputMode="decimal"
                    value={form[assetClass]}
                    onChange={(event) => setDraft({ ...form, [assetClass]: event.target.value })}
                    required
                  />
                </label>
              ))}
              <p className={`text-xs ${sumValid ? "text-zinc-500" : "text-amber-300"}`}>
                Total {Number.isFinite(sum) ? sum.toFixed(2) : "—"}%. It must be 100%.
              </p>
              {saveTargets.isError ? <ErrorState error={saveTargets.error} /> : null}
              {saveTargets.isSuccess && draft === null ? (
                <p className="text-xs text-emerald-300">Targets saved.</p>
              ) : null}
              <Button type="submit" className="w-full" disabled={!sumValid || saveTargets.isPending}>
                {saveTargets.isPending ? "Saving..." : "Save targets"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
