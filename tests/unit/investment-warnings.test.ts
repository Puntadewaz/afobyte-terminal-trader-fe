import { describe, expect, it } from "vitest";
import { describeWarning } from "@/lib/investment-warnings";

describe("describeWarning", () => {
  it("names the holding and its market when prices fall back to transaction prices", () => {
    expect(describeWarning({ code: "NO_DAILY_SERIES", market: "idx_stock", symbol: "BBCA" })).toBe(
      "No daily price source for BBCA (IDX stock). It is valued at the last buy or sell price.",
    );
  });

  it("states the date a partial price series starts from", () => {
    expect(
      describeWarning({ code: "PARTIAL_DAILY_SERIES", market: "crypto", symbol: "BTC", series_from: "2025-06-01" }),
    ).toContain("start on 2025-06-01");
  });

  it("explains a missing benchmark without inventing a comparison", () => {
    expect(describeWarning({ code: "BENCHMARK_PRICE_UNAVAILABLE", benchmark: "sp500_etf", reason: "PROVIDER_NOT_CONFIGURED" })).toBe(
      "The benchmark could not be loaded (PROVIDER_NOT_CONFIGURED). Its comparison is hidden.",
    );
  });

  it("shows unknown codes instead of hiding them", () => {
    expect(describeWarning({ code: "SOMETHING_NEW" })).toBe("Data warning: SOMETHING_NEW.");
  });
});
