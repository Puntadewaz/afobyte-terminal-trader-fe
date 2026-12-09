import { http } from "@/services/api/http";

export type EntryType = "deposit" | "withdrawal" | "expense";

export interface BookkeepingReport {
  period: "monthly";
  totals: {
    deposits: number;
    withdrawals: number;
    expenses: number;
    fees: number;
  };
}

export interface BookkeepingEntry {
  id: number;
  entry_type: EntryType;
  amount: number;
  fee: number | null;
  note: string | null;
  occurred_at: string;
}

export interface BookkeepingEntryInput {
  entry_type: EntryType;
  amount: number;
  fee?: number;
  note?: string;
  occurred_at: string;
}

export function fetchBookkeepingReport(): Promise<BookkeepingReport> {
  return http<BookkeepingReport>("/api/v1/bookkeeping/reports?period=monthly");
}

export function fetchBookkeepingEntries(): Promise<BookkeepingEntry[]> {
  return http<BookkeepingEntry[]>("/api/v1/bookkeeping/entries");
}

export function saveBookkeepingEntry(input: BookkeepingEntryInput): Promise<BookkeepingEntry> {
  return http<BookkeepingEntry>("/api/v1/bookkeeping/entries", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
