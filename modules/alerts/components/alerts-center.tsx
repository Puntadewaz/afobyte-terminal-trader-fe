"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/query-state";
import { MARKET_OPTIONS } from "@/constants/markets";
import { formatDateTime } from "@/lib/format";
import {
  useAlertTestMutation,
  useAlertsQuery,
  useCreateAlertMutation,
  useDeleteAlertMutation,
} from "@/hooks/use-alerts";
import type { AlertSeverity } from "@/services/api/alerts";
import type { Market } from "@/services/api/portfolio";

const SEVERITY_OPTIONS: AlertSeverity[] = ["info", "warning", "critical"];
const EMPTY_FORM = { alertType: "", severity: "info" as AlertSeverity, message: "", symbol: "", market: "" };

export function AlertsCenter() {
  const alerts = useAlertsQuery();
  const create = useCreateAlertMutation();
  const remove = useDeleteAlertMutation();
  const test = useAlertTestMutation();

  const [filter, setFilter] = useState<"all" | AlertSeverity>("all");
  const [form, setForm] = useState(EMPTY_FORM);
  const [chatId, setChatId] = useState("");

  const rows = (alerts.data ?? []).filter((alert) => filter === "all" || alert.severity === filter);
  const isFormValid = form.alertType.trim() !== "" && form.message.trim() !== "";

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormValid) return;
    create.mutate(
      {
        alert_type: form.alertType.trim(),
        severity: form.severity,
        message: form.message.trim(),
        symbol: form.symbol.trim().toUpperCase() || undefined,
        market: (form.market || undefined) as Market | undefined,
      },
      { onSuccess: () => setForm(EMPTY_FORM) },
    );
  }

  const isTestValid = chatId.trim() !== "";

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Alerts</CardTitle>
          <Select value={filter} onChange={(event) => setFilter(event.target.value as "all" | AlertSeverity)}>
            <option value="all">All severity</option>
            {SEVERITY_OPTIONS.map((severity) => (
              <option key={severity} value={severity}>{severity}</option>
            ))}
          </Select>
        </CardHeader>
        <CardContent className="space-y-2">
          {alerts.isPending ? (
            <LoadingState rows={3} label="Loading alerts" />
          ) : alerts.isError ? (
            <ErrorState error={alerts.error} onRetry={() => alerts.refetch()} />
          ) : rows.length === 0 ? (
            <EmptyState>{filter === "all" ? "No alerts yet." : "No alerts match this severity."}</EmptyState>
          ) : (
            rows.map((alert) => (
              <div key={alert.id} className="rounded-md border border-zinc-800 bg-zinc-950/40 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-zinc-200">
                    {alert.alert_type}{alert.symbol ? ` - ${alert.symbol}` : ""}
                  </p>
                  <div className="flex items-center gap-2">
                    <Badge variant={alert.severity === "critical" ? "bearish" : alert.severity === "warning" ? "warning" : "info"}>
                      {alert.severity}
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={remove.isPending}
                      onClick={() => remove.mutate(alert.id)}
                      aria-label={`Delete alert ${alert.id}`}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-zinc-400">{alert.message}</p>
                <p className="text-xs text-zinc-500">{formatDateTime(alert.created_at)}</p>
              </div>
            ))
          )}
          {remove.isError ? <ErrorState error={remove.error} /> : null}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>New Alert</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={submit}>
              <label className="grid gap-1 text-xs text-zinc-400">
                Type
                <Input value={form.alertType} onChange={(event) => setForm((prev) => ({ ...prev, alertType: event.target.value }))} placeholder="price_level" required />
              </label>
              <label className="grid gap-1 text-xs text-zinc-400">
                Severity
                <Select value={form.severity} onChange={(event) => setForm((prev) => ({ ...prev, severity: event.target.value as AlertSeverity }))}>
                  {SEVERITY_OPTIONS.map((severity) => (
                    <option key={severity} value={severity}>{severity}</option>
                  ))}
                </Select>
              </label>
              <label className="grid gap-1 text-xs text-zinc-400">
                Symbol (optional)
                <Input value={form.symbol} onChange={(event) => setForm((prev) => ({ ...prev, symbol: event.target.value }))} />
              </label>
              <label className="grid gap-1 text-xs text-zinc-400">
                Market (optional)
                <Select value={form.market} onChange={(event) => setForm((prev) => ({ ...prev, market: event.target.value }))}>
                  <option value="">None</option>
                  {MARKET_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </Select>
              </label>
              <label className="grid gap-1 text-xs text-zinc-400">
                Message
                <Input value={form.message} onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))} required />
              </label>
              {create.isError ? <ErrorState error={create.error} /> : null}
              <Button type="submit" className="w-full" disabled={!isFormValid || create.isPending}>
                {create.isPending ? "Saving..." : "Create Alert"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Test Notification</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <label className="grid gap-1 text-xs text-zinc-400">
              Chat ID
              <Input value={chatId} onChange={(event) => setChatId(event.target.value)} />
            </label>
            {test.isError ? <ErrorState error={test.error} /> : null}
            {test.data ? (
              <p className={`text-xs ${test.data.ok ? "text-emerald-400" : "text-red-400"}`}>
                {test.data.ok ? "Test notification sent." : "Test notification failed."} {test.data.detail ?? ""}
              </p>
            ) : null}
            <Button
              variant="outline"
              className="w-full"
              disabled={!isTestValid || test.isPending}
              onClick={() => test.mutate({ chat_id: chatId.trim(), message: "AfoByte test notification" })}
            >
              {test.isPending ? "Sending..." : "Send Test"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
