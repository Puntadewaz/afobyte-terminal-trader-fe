import { http } from "@/services/api/http";

export type AssetClass = "crypto" | "us_stock" | "idx_stock" | "cash";

export const ASSET_CLASS_LABELS: Record<AssetClass, string> = {
  crypto: "Crypto",
  us_stock: "US Stock",
  idx_stock: "IDX Stock",
  cash: "Cash",
};

export const ASSET_CLASSES: AssetClass[] = ["crypto", "us_stock", "idx_stock", "cash"];

/** Mirrors the backend benchmark ids (app/domains/performance/service.py). */
export const BENCHMARK_OPTIONS = [
  { id: "sp500_etf", label: "S&P 500 ETF (SPY)" },
  { id: "btc", label: "Bitcoin (BTC)" },
  { id: "none", label: "No benchmark" },
] as const;

export type BenchmarkId = (typeof BENCHMARK_OPTIONS)[number]["id"];

/** Backend warning codes. Unknown codes are shown as-is by the UI rather than dropped. */
export interface DataWarning {
  code: string;
  market?: string;
  symbol?: string;
  benchmark?: string;
  reason?: string;
  series_from?: string;
}

export interface PerformancePortfolio {
  current_value: number;
  net_invested: number;
  profit: number;
  twr_pct: number | null;
  twr_annualized_pct: number | null;
  xirr_pct: number | null;
  span_days: number;
}

export interface PerformanceBenchmark {
  id: string;
  label: string;
  ending_value: number;
  xirr_pct: number | null;
  price_return_pct: number | null;
}

export interface PerformanceResult {
  as_of: string;
  start_date: string | null;
  base_currency: string;
  portfolio: PerformancePortfolio | null;
  benchmark: PerformanceBenchmark | null;
  excess_xirr_pct: number | null;
  excess_twr_pct: number | null;
  price_sources: { market: string; symbol: string; source: "daily_close" | "transaction_price" }[];
  warnings: DataWarning[];
}

export interface AllocationClassRow {
  asset_class: AssetClass;
  value: number;
  current_pct: number;
  target_pct: number | null;
  deviation_pct: number | null;
  target_value: number | null;
  gap_value: number | null;
}

export interface AllocationStatus {
  as_of: string;
  total_value: number;
  classes: AllocationClassRow[];
  suggestions: { asset_class: AssetClass; buy_amount: number }[];
  budget: number;
  unallocated: number;
  has_targets: boolean;
  warnings: DataWarning[];
}

export interface AllocationTarget {
  asset_class: AssetClass;
  target_pct: number;
  updated_at: string;
}

export interface Thesis {
  id: number;
  transaction_id: number;
  symbol: string;
  market: string;
  reason: string;
  invalidation_condition: string;
  review_after_months: 3 | 6;
  review_due_date: string;
  last_reviewed_at: string | null;
  review_note: string | null;
  created_at: string;
  updated_at: string;
  txn_time: string;
  quantity: number | null;
  price: number | null;
  amount: number;
  is_due: boolean;
}

export interface PendingBuy {
  id: number;
  symbol: string;
  market: string;
  quantity: number | null;
  price: number | null;
  amount: number;
  txn_time: string;
}

export interface ThesisInput {
  transaction_id: number;
  reason: string;
  invalidation_condition: string;
  review_after_months: 3 | 6;
}

export interface MonthlyReport {
  month: string;
  period: { start: string; end: string; as_of: string };
  base_currency: string;
  value: {
    start: number;
    end: number;
    net_flow: number;
    change: number;
    monthly_return_pct: number | null;
  };
  allocation: {
    total_value: number;
    has_targets: boolean;
    classes: AllocationClassRow[];
  };
  theses_due: Thesis[];
  warnings: DataWarning[];
}

export function fetchPerformance(benchmark: BenchmarkId): Promise<PerformanceResult> {
  return http<PerformanceResult>(`/api/v1/performance?benchmark=${encodeURIComponent(benchmark)}`);
}

export function fetchAllocation(budget?: number): Promise<AllocationStatus> {
  const query = budget === undefined ? "" : `?budget=${encodeURIComponent(String(budget))}`;
  return http<AllocationStatus>(`/api/v1/allocation${query}`);
}

export function fetchAllocationTargets(): Promise<AllocationTarget[]> {
  return http<AllocationTarget[]>("/api/v1/allocation/targets");
}

export function saveAllocationTargets(
  targets: { asset_class: AssetClass; target_pct: number }[],
): Promise<AllocationTarget[]> {
  return http<AllocationTarget[]>("/api/v1/allocation/targets", {
    method: "PUT",
    body: JSON.stringify({ targets }),
  });
}

export function fetchTheses(options: { dueOnly?: boolean } = {}): Promise<Thesis[]> {
  const query = options.dueOnly ? "?due=1" : "";
  return http<Thesis[]>(`/api/v1/theses${query}`);
}

export function fetchPendingBuys(): Promise<PendingBuy[]> {
  return http<PendingBuy[]>("/api/v1/theses/pending-buys");
}

export function createThesis(input: ThesisInput): Promise<Thesis> {
  return http<Thesis>("/api/v1/theses", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function reviewThesis(id: number, reviewNote: string): Promise<Thesis> {
  return http<Thesis>(`/api/v1/theses/${id}/review`, {
    method: "POST",
    body: JSON.stringify({ review_note: reviewNote }),
  });
}

export function fetchMonthlyReport(month?: string): Promise<MonthlyReport> {
  const query = month ? `?month=${encodeURIComponent(month)}` : "";
  return http<MonthlyReport>(`/api/v1/reports/monthly${query}`);
}
