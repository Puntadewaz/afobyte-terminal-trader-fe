import { describe, expect, it } from "vitest";
import {
  canCommit,
  guessMapping,
  missingRequiredFields,
  parseCsvHeader,
} from "@/lib/csv-import";

describe("parseCsvHeader", () => {
  it("reads the first record and trims spaces", () => {
    expect(parseCsvHeader("Date, Type ,Amount\n2025-01-01,buy,10")).toEqual(["Date", "Type", "Amount"]);
  });

  it("handles quoted fields with commas and escaped quotes", () => {
    expect(parseCsvHeader('"Date, time","Note ""x""",Amount\r\n')).toEqual(['Date, time', 'Note "x"', "Amount"]);
  });

  it("ignores a UTF-8 byte order mark", () => {
    expect(parseCsvHeader("﻿date,amount")).toEqual(["date", "amount"]);
  });

  it("returns no headers for empty input", () => {
    expect(parseCsvHeader("")).toEqual([]);
  });
});

describe("guessMapping", () => {
  it("maps common English and Indonesian headers to fields", () => {
    const mapping = guessMapping(["Tanggal", "Jenis", "Kode", "Pasar", "Qty", "Harga", "Biaya", "Nilai"]);
    expect(mapping).toEqual({
      txn_time: "Tanggal",
      txn_type: "Jenis",
      symbol: "Kode",
      market: "Pasar",
      quantity: "Qty",
      price: "Harga",
      fee: "Biaya",
      amount: "Nilai",
    });
  });

  it("normalises case, spaces and dashes before matching", () => {
    expect(guessMapping(["Txn Time", "TYPE", "avg-price"])).toMatchObject({
      txn_time: "Txn Time",
      txn_type: "TYPE",
      price: "avg-price",
    });
  });

  it("leaves fields unmapped when nothing looks like them", () => {
    expect(guessMapping(["foo", "bar"])).toEqual({});
  });
});

describe("missingRequiredFields", () => {
  it("lists required fields that are not mapped yet", () => {
    expect(missingRequiredFields({ txn_time: "d", txn_type: "t" })).toEqual(["amount"]);
    expect(missingRequiredFields({ txn_time: "d", txn_type: "t", amount: "a" })).toEqual([]);
  });
});

describe("canCommit", () => {
  it("allows commit only for a preview with importable rows and no errors", () => {
    expect(canCommit(null)).toBe(false);
    expect(canCommit({ total: 2, importable: 2, duplicates: 0, errors: 0 })).toBe(true);
    expect(canCommit({ total: 3, importable: 2, duplicates: 0, errors: 1 })).toBe(false);
    expect(canCommit({ total: 2, importable: 0, duplicates: 2, errors: 0 })).toBe(false);
  });
});
