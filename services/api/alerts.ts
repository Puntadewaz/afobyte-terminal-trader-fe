import { http } from "@/services/api/http";
import type { Market } from "@/services/api/portfolio";

export type AlertSeverity = "info" | "warning" | "critical";

export interface AlertItem {
  id: number;
  alert_type: string;
  severity: AlertSeverity;
  message: string;
  symbol: string | null;
  market: Market | null;
  created_at: string;
}

export interface AlertInput {
  alert_type: string;
  severity: AlertSeverity;
  message: string;
  symbol?: string;
  market?: Market;
}

export interface AlertTestResult {
  ok: boolean;
  detail?: string;
}

export function fetchAlerts(): Promise<AlertItem[]> {
  return http<AlertItem[]>("/api/v1/alerts");
}

export function createAlert(input: AlertInput): Promise<AlertItem> {
  return http<AlertItem>("/api/v1/alerts", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function deleteAlert(id: number): Promise<unknown> {
  return http<unknown>(`/api/v1/alerts/${id}`, { method: "DELETE" });
}

export function sendAlertTest(input: { chat_id: string; message: string }): Promise<AlertTestResult> {
  return http<AlertTestResult>("/api/v1/alerts/test", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
