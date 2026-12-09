"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/query-state";
import { formatCurrency, formatPercent } from "@/lib/format";
import { useAlertsQuery } from "@/hooks/use-alerts";
import { useBookkeepingReportQuery } from "@/hooks/use-bookkeeping";
import { useThesesQuery } from "@/hooks/use-investment";
import { usePortfolioAnalyticsQuery } from "@/hooks/use-portfolio";

export function DashboardOverview() {
  const portfolio = usePortfolioAnalyticsQuery();
  const report = useBookkeepingReportQuery();
  const alerts = useAlertsQuery();
  const dueTheses = useThesesQuery({ dueOnly: true });

  const holdings = portfolio.data?.holdings ?? [];
  const unrealizedPnl = holdings.reduce((sum, item) => sum + item.unrealized_pnl, 0);

  const totals = report.data?.totals;
  const netThisMonth = totals
    ? totals.deposits - totals.withdrawals - totals.expenses - totals.fees
    : null;

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Value</CardTitle>
          <Badge variant="info">Local</Badge>
        </CardHeader>
        <CardContent>
          {portfolio.isPending ? (
            <LoadingState rows={2} label="Loading portfolio value" />
          ) : portfolio.isError ? (
            <ErrorState error={portfolio.error} onRetry={() => portfolio.refetch()} />
          ) : holdings.length === 0 ? (
            <EmptyState>No holdings yet. Add one on the Portfolio page.</EmptyState>
          ) : (
            <>
              <p className="text-2xl font-semibold text-zinc-100">
                {formatCurrency(portfolio.data.total_market_value)}
              </p>
              <p className="mt-2 text-xs text-zinc-400">Unrealized PnL {formatCurrency(unrealizedPnl)}</p>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Net This Month</CardTitle>
          <Badge variant="neutral">Bookkeeping</Badge>
        </CardHeader>
        <CardContent>
          {report.isPending ? (
            <LoadingState rows={2} label="Loading monthly report" />
          ) : report.isError ? (
            <ErrorState error={report.error} onRetry={() => report.refetch()} />
          ) : netThisMonth === null ? null : (
            <>
              <p className="text-2xl font-semibold text-zinc-100">{formatCurrency(netThisMonth)}</p>
              <p className="mt-2 text-xs text-zinc-400">
                Deposits {formatCurrency(totals?.deposits ?? 0)} / Fees {formatCurrency(totals?.fees ?? 0)}
              </p>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Alerts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {alerts.isPending ? (
            <LoadingState rows={2} label="Loading alerts" />
          ) : alerts.isError ? (
            <ErrorState error={alerts.error} onRetry={() => alerts.refetch()} />
          ) : (alerts.data ?? []).length === 0 ? (
            <EmptyState>No alerts recorded.</EmptyState>
          ) : (
            alerts.data?.slice(0, 4).map((alert) => (
              <div key={alert.id} className="rounded-md border border-zinc-800 p-2">
                <p className="text-xs font-medium text-zinc-200">{alert.alert_type}</p>
                <p className="text-xs text-zinc-500">{alert.message}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Allocation Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {portfolio.isPending ? (
            <LoadingState rows={3} label="Loading allocation" />
          ) : portfolio.isError ? (
            <ErrorState error={portfolio.error} onRetry={() => portfolio.refetch()} />
          ) : holdings.length === 0 ? (
            <EmptyState>Allocation appears once you add holdings.</EmptyState>
          ) : (
            holdings.map((item) => (
              <div key={item.symbol} className="space-y-1">
                <div className="flex items-center justify-between text-xs text-zinc-300">
                  <span>{item.symbol}</span>
                  <span>{formatPercent(item.allocation_pct)}</span>
                </div>
                <Progress value={item.allocation_pct} />
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Theses to Review</CardTitle>
          <Badge variant={(dueTheses.data ?? []).length > 0 ? "warning" : "neutral"}>Journal</Badge>
        </CardHeader>
        <CardContent className="space-y-2">
          {dueTheses.isPending ? (
            <LoadingState rows={2} label="Loading theses" />
          ) : dueTheses.isError ? (
            <ErrorState error={dueTheses.error} onRetry={() => dueTheses.refetch()} />
          ) : (dueTheses.data ?? []).length === 0 ? (
            <EmptyState>No thesis is due for review.</EmptyState>
          ) : (
            <>
              <p className="text-2xl font-semibold text-zinc-100">{dueTheses.data?.length}</p>
              <p className="text-xs text-zinc-400">
                {dueTheses.data?.slice(0, 3).map((thesis) => thesis.symbol).join(", ")}
                {(dueTheses.data?.length ?? 0) > 3 ? " and more" : ""} past their review date.
              </p>
            </>
          )}
          <Link href="/theses" className="inline-block text-xs text-cyan-300 hover:underline">
            Open theses
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
