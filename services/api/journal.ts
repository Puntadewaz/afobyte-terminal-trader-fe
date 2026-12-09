import { http } from "@/services/api/http";
import type { Market } from "@/services/api/portfolio";

export interface JournalEntry {
  id: number;
  symbol: string | null;
  market: Market | null;
  setup_category: string | null;
  side: string | null;
  entry_price: number | null;
  exit_price: number | null;
  stop_price: number | null;
  size: number | null;
  rr_target: number | null;
  pnl: number | null;
  notes: string | null;
  created_at: string;
}

export type JournalEntryInput = Partial<Omit<JournalEntry, "id" | "created_at">>;

export interface JournalStats {
  total_trades: number;
  winrate: number;
  average_rr: number;
}

export function fetchJournal(): Promise<JournalEntry[]> {
  return http<JournalEntry[]>("/api/v1/journal");
}

export function saveJournalEntry(input: JournalEntryInput): Promise<JournalEntry> {
  return http<JournalEntry>("/api/v1/journal", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function fetchJournalStats(): Promise<JournalStats> {
  return http<JournalStats>("/api/v1/journal/stats");
}
