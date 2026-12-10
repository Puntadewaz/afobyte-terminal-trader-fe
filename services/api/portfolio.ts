import { http } from "@/services/api/http";

export type Market = "crypto" | "us_stock" | "idx_stock";

export interface PortfolioHolding {
  symbol: string;
  market: Market;
  quantity: number;
  avg_cost: number;
  last_price: number | null;
  updated_at?: string;
}

export interface PortfolioHoldingInput {
  symbol: string;
  market: Market;
  quantity: number;
  avg_cost: number;
  last_price?: number;
}

export interface PortfolioAnalyticsHolding {
  symbol: string;
  quantity: number;
  avg_cost: number;
  last_price: number;
  market_value: number;
  unrealized_pnl: number;
  allocation_pct: number;
}

export interface PortfolioAnalytics {
  holdings: PortfolioAnalyticsHolding[];
  total_market_value: number;
}

export interface PortfolioTransaction {
  id: number;
  symbol: string | null;
  market: Market | null;
  txn_type: string;
  quantity: number | null;
  price: number | null;
  fee: number | null;
  amount: number;
  txn_time: string;
}

export interface PortfolioTransactionInput {
  symbol?: string;
  market?: Market;
  txn_type: string;
  quantity?: number;
  price?: number;
  fee?: number;
  amount: number;
  txn_time: string;
}

export function fetchPortfolio(): Promise<PortfolioHolding[]> {
  return http<PortfolioHolding[]>("/api/v1/portfolio");
}

export function saveHolding(input: PortfolioHoldingInput): Promise<PortfolioHolding> {
  return http<PortfolioHolding>("/api/v1/portfolio", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function fetchPortfolioAnalytics(): Promise<PortfolioAnalytics> {
  return http<PortfolioAnalytics>("/api/v1/portfolio/analytics");
}

export function fetchTransactions(): Promise<PortfolioTransaction[]> {
  return http<PortfolioTransaction[]>("/api/v1/portfolio/transactions");
}

export function saveTransaction(input: PortfolioTransactionInput): Promise<PortfolioTransaction> {
  return http<PortfolioTransaction>("/api/v1/portfolio/transactions", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export interface ImportRequest {
  csv: string;
  mapping: Partial<Record<string, string>>;
}

export interface ImportSummary {
  total: number;
  importable: number;
  duplicates: number;
  errors: number;
}

export interface ImportRowResult {
  line: number;
  status: "ok" | "duplicate" | "error";
  reason: string | null;
  transaction: {
    symbol: string | null;
    market: Market | null;
    txn_type: string;
    quantity: number | null;
    price: number | null;
    fee: number;
    amount: number;
    txn_time: string;
  } | null;
}

export interface ImportPreview {
  summary: ImportSummary;
  rows: ImportRowResult[];
}

export interface ImportCommitResult {
  imported: number;
  duplicates_skipped: number;
  summary: ImportSummary;
}

export function previewTransactionImport(input: ImportRequest): Promise<ImportPreview> {
  return http<ImportPreview>("/api/v1/portfolio/transactions/import/preview", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function commitTransactionImport(input: ImportRequest): Promise<ImportCommitResult> {
  return http<ImportCommitResult>("/api/v1/portfolio/transactions/import", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
