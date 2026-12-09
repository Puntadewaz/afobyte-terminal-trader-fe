"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/query-state";
import { TBody, TD, TH, THead, Table } from "@/components/ui/table";
import { formatCurrency, formatPercent } from "@/lib/format";
import { assetClassLabel, describeWarning } from "@/lib/investment-warnings";
import { useMonthlyReportQuery } from "@/hooks/use-investment";

function currentMonthUtc(): string {
  return new Date().toISOString().slice(0, 7);
}

function signedCurrency(value: number): string {
  return `${value > 0 ? "+" : ""}${formatCurrency(value)}`;
}

function signedPercent(value: number | null): string {
  if (value === null) return "—";
  return `${value > 0 ? "+" : ""}${formatPercent(value)}`;
}

export function MonthlyReportPanel() {
  const [month, setMonth] = useState(currentMonthUtc);
  const maxMonth = currentMonthUtc();
  const query = useMonthlyReportQuery(month);
  const report = query.data;

  return (
    <div className="space-y-4 print:space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
        <label className="grid gap-1 text-xs text-zinc-400">
          Month
          <Input
            type="month"
            className="w-44"
            max={maxMonth}
            value={month}
            onChange={(event) => {
              if (event.target.value) setMonth(event.target.value);
            }}
          />
        </label>
        <Button variant="outline" size="sm" onClick={() => window.print()} disabled={!report}>
          Print
        </Button>
      </div>

      {query.isPending ? (
        <LoadingState rows={5} label="Loading monthly report" />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : !report ? null : (
        <>
          <header className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold text-zinc-100">Monthly report · {report.month}</h2>
            <p className="text-xs text-zinc-500">
              {report.period.start} to {report.period.as_of} · {report.base_currency}
            </p>
          </header>

          <div className="grid gap-4 md:grid-cols-4">
            <Metric title="Ending value" value={formatCurrency(report.value.end)} />
            <Metric
              title="Change"
              value={signedCurrency(report.value.change)}
              hint="Excludes deposits and withdrawals"
              tone={report.value.change}
            />
            <Metric
              title="Monthly return"
              value={signedPercent(report.value.monthly_return_pct)}
              hint="Time-weighted"
              tone={report.value.monthly_return_pct}
            />
            <Metric title="Net deposits" value={signedCurrency(report.value.net_flow)} />
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader>
                <CardTitle>Allocation vs target</CardTitle>
                <Badge variant="info">As of {report.period.as_of}</Badge>
              </CardHeader>
              <CardContent>
                {report.allocation.has_targets ? (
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
                      {report.allocation.classes.map((row) => (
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
                ) : (
                  <EmptyState>No targets set. Add them on the Allocation page.</EmptyState>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Theses to review ({report.theses_due.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {report.theses_due.length === 0 ? (
                  <EmptyState>Nothing due by this date.</EmptyState>
                ) : (
                  report.theses_due.map((thesis) => (
                    <div key={thesis.id} className="rounded-md border border-zinc-800 p-2">
                      <p className="text-xs font-medium text-zinc-200">
                        {thesis.symbol} · due {thesis.review_due_date}
                      </p>
                      <p className="text-xs text-zinc-500">{thesis.invalidation_condition}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {report.warnings.length > 0 ? (
            <ul className="space-y-1 text-xs text-amber-300">
              {report.warnings.map((warning, index) => (
                <li key={`${warning.code}-${index}`}>{describeWarning(warning)}</li>
              ))}
            </ul>
          ) : null}
        </>
      )}
    </div>
  );
}

function Metric({
  title,
  value,
  hint,
  tone,
}: {
  title: string;
  value: string;
  hint?: string;
  tone?: number | null;
}) {
  const toneClass =
    tone === undefined || tone === null || tone === 0
      ? "text-zinc-100"
      : tone > 0
        ? "text-emerald-300"
        : "text-red-300";
  return (
    <Card>
      <CardContent className="space-y-1 pt-4">
        <p className="text-xs text-zinc-400">{title}</p>
        <p className={`text-xl font-semibold ${toneClass}`}>{value}</p>
        {hint ? <p className="text-[11px] text-zinc-500">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}
