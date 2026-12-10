"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/query-state";
import { TBody, TD, TH, THead, Table } from "@/components/ui/table";
import { formatPercent } from "@/lib/format";
import { useMoneyFormatter } from "@/hooks/use-fx";
import { describeWarning } from "@/lib/investment-warnings";
import { usePerformanceQuery } from "@/hooks/use-investment";
import { BENCHMARK_OPTIONS, type BenchmarkId, type PerformanceResult } from "@/services/api/investment";

function signedPercent(value: number | null): string {
  if (value === null) return "—";
  return `${value > 0 ? "+" : ""}${formatPercent(value)}`;
}

function toneClass(value: number | null): string {
  if (value === null || value === 0) return "text-zinc-200";
  return value > 0 ? "text-emerald-300" : "text-red-300";
}

export function PerformancePanel() {
  const [benchmark, setBenchmark] = useState<BenchmarkId>("sp500_etf");
  const query = usePerformanceQuery(benchmark);
  const data: PerformanceResult | undefined = query.data;
  const money = useMoneyFormatter();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label className="grid gap-1 text-xs text-zinc-400">
          Compare against
          <Select value={benchmark} onChange={(event) => setBenchmark(event.target.value as BenchmarkId)}>
            {BENCHMARK_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>
        {data ? (
          <p className="text-xs text-zinc-500">
            As of {data.as_of} · {data.base_currency}
            {data.start_date ? ` · since ${data.start_date}` : ""}
          </p>
        ) : null}
      </div>

      {query.isPending ? (
        <LoadingState rows={4} label="Loading performance" />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : !data?.portfolio ? (
        <Card>
          <CardContent className="space-y-3">
            <EmptyState>Returns appear after the first deposit is recorded in the portfolio ledger.</EmptyState>
            <WarningList warnings={data?.warnings ?? []} />
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Portfolio value</CardTitle>
                <Badge variant="info">Ledger</Badge>
              </CardHeader>
              <CardContent className="space-y-1">
                <p className="text-2xl font-semibold text-zinc-100">{money.format(data.portfolio.current_value)}</p>
                <p className="text-xs text-zinc-400">
                  Invested {money.format(data.portfolio.net_invested)} · Profit{" "}
                  <span className={toneClass(data.portfolio.profit)}>{money.format(data.portfolio.profit)}</span>
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Time-weighted return (TWR)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <p className={`text-2xl font-semibold ${toneClass(data.portfolio.twr_pct)}`}>
                  {signedPercent(data.portfolio.twr_pct)}
                </p>
                <p className="text-xs text-zinc-400">
                  {data.portfolio.twr_annualized_pct === null
                    ? "Annualised after one full year"
                    : `${signedPercent(data.portfolio.twr_annualized_pct)} per year`}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Money-weighted return (XIRR)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <p className={`text-2xl font-semibold ${toneClass(data.portfolio.xirr_pct)}`}>
                  {signedPercent(data.portfolio.xirr_pct)}
                </p>
                <p className="text-xs text-zinc-400">Annualised, timing of deposits included</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Against benchmark</CardTitle>
            </CardHeader>
            <CardContent>
              {data.benchmark ? (
                <Table>
                  <THead>
                    <tr>
                      <TH>Measure</TH>
                      <TH className="text-right">Portfolio</TH>
                      <TH className="text-right">{data.benchmark.label}</TH>
                      <TH className="text-right">Difference</TH>
                    </tr>
                  </THead>
                  <TBody>
                    <tr>
                      <TD>XIRR (same deposits and withdrawals)</TD>
                      <TD className="text-right">{signedPercent(data.portfolio.xirr_pct)}</TD>
                      <TD className="text-right">{signedPercent(data.benchmark.xirr_pct)}</TD>
                      <TD className={`text-right ${toneClass(data.excess_xirr_pct)}`}>
                        {signedPercent(data.excess_xirr_pct)}
                      </TD>
                    </tr>
                    <tr>
                      <TD>Return on price (TWR vs price change)</TD>
                      <TD className="text-right">{signedPercent(data.portfolio.twr_pct)}</TD>
                      <TD className="text-right">{signedPercent(data.benchmark.price_return_pct)}</TD>
                      <TD className={`text-right ${toneClass(data.excess_twr_pct)}`}>
                        {signedPercent(data.excess_twr_pct)}
                      </TD>
                    </tr>
                  </TBody>
                </Table>
              ) : (
                <EmptyState>No benchmark comparison for this period.</EmptyState>
              )}
            </CardContent>
          </Card>

          {data.warnings.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Data notes</CardTitle>
              </CardHeader>
              <CardContent>
                <WarningList warnings={data.warnings} />
              </CardContent>
            </Card>
          ) : null}

          <p className="text-xs text-zinc-500">
            TWR measures the investments alone: deposits and withdrawals do not count as gains. XIRR weights each deposit by
            how long it was invested. The benchmark receives the same cash flows on the same days.
          </p>
        </>
      )}
    </div>
  );
}

function WarningList({ warnings }: { warnings: { code: string }[] }) {
  if (warnings.length === 0) return null;
  return (
    <ul className="space-y-1 text-xs text-amber-300">
      {warnings.map((warning, index) => (
        <li key={`${warning.code}-${index}`}>{describeWarning(warning)}</li>
      ))}
    </ul>
  );
}
