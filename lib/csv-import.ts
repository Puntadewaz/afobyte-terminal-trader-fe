/**
 * Client-side helpers for the CSV import card. These only shape the UX (header dropdowns, when the
 * commit button is enabled). The backend re-validates every row and is the authority.
 */

export const IMPORT_FIELDS = [
  "txn_time",
  "txn_type",
  "amount",
  "symbol",
  "market",
  "quantity",
  "price",
  "fee",
] as const;

export type ImportField = (typeof IMPORT_FIELDS)[number];
export type ImportMapping = Partial<Record<ImportField, string>>;

export const REQUIRED_IMPORT_FIELDS: readonly ImportField[] = ["txn_time", "txn_type", "amount"];

export const IMPORT_FIELD_LABELS: Record<ImportField, string> = {
  txn_time: "Date and time",
  txn_type: "Type",
  amount: "Amount (USD)",
  symbol: "Symbol",
  market: "Market",
  quantity: "Quantity",
  price: "Price",
  fee: "Fee",
};

// Header names that usually mean a field. Matched after lowercasing and turning spaces or dashes into "_".
const ALIASES: Record<ImportField, readonly string[]> = {
  txn_time: ["txn_time", "date", "datetime", "time", "tanggal", "waktu"],
  txn_type: ["txn_type", "type", "jenis", "action", "side"],
  amount: ["amount", "value", "total", "nilai"],
  symbol: ["symbol", "ticker", "kode", "asset"],
  market: ["market", "pasar", "exchange"],
  quantity: ["quantity", "qty", "units", "unit", "lot"],
  price: ["price", "harga", "avg_price"],
  fee: ["fee", "fees", "biaya"],
};

export function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

/** Parses the first CSV record (RFC 4180 quoting, "" escapes a quote). Enough for a header row. */
export function parseCsvHeader(text: string): string[] {
  const source = text.replace(/^﻿/, "");
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (inQuotes) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      fields.push(current.trim());
      current = "";
    } else if (char === "\n" || char === "\r") {
      break;
    } else {
      current += char;
    }
  }
  fields.push(current.trim());
  return fields.filter((field) => field !== "");
}

export function guessMapping(headers: readonly string[]): ImportMapping {
  const byNormalized = new Map<string, string>();
  for (const header of headers) {
    const key = normalizeHeader(header);
    if (!byNormalized.has(key)) byNormalized.set(key, header);
  }

  const mapping: ImportMapping = {};
  for (const field of IMPORT_FIELDS) {
    for (const alias of ALIASES[field]) {
      const header = byNormalized.get(alias);
      if (header) {
        mapping[field] = header;
        break;
      }
    }
  }
  return mapping;
}

export function missingRequiredFields(mapping: ImportMapping): ImportField[] {
  return REQUIRED_IMPORT_FIELDS.filter((field) => !mapping[field]);
}

export interface ImportSummary {
  total: number;
  importable: number;
  duplicates: number;
  errors: number;
}

/** The commit button is enabled only for a fresh preview with no error rows and at least one new row. */
export function canCommit(summary: ImportSummary | null): boolean {
  return summary !== null && summary.errors === 0 && summary.importable > 0;
}

export const MAX_IMPORT_BYTES = 256 * 1024;
