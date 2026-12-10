import { describe, expect, it } from "vitest";
import { formatMoney, roundHalfUp, toDisplayAmount } from "@/lib/money";

describe("roundHalfUp", () => {
  it("rounds .5 away from zero, matching the backend", () => {
    expect(roundHalfUp(9187.5, 0)).toBe(9188);
    expect(roundHalfUp(-9187.5, 0)).toBe(-9188);
    expect(roundHalfUp(2.675, 2)).toBe(2.68);
  });

  it("keeps values below the rounding point", () => {
    expect(roundHalfUp(7350.4, 0)).toBe(7350);
    expect(roundHalfUp(0, 0)).toBe(0);
  });
});

describe("toDisplayAmount", () => {
  it("keeps USD untouched", () => {
    expect(toDisplayAmount(1234.56, "USD", null)).toBe(1234.56);
  });

  it("converts USD to whole rupiah with the given rate", () => {
    expect(toDisplayAmount(1, "IDR", 18375)).toBe(18375);
    expect(toDisplayAmount(0.5, "IDR", 18375)).toBe(9188);
  });

  it("returns null for IDR without a usable rate instead of inventing one", () => {
    expect(toDisplayAmount(10, "IDR", null)).toBeNull();
    expect(toDisplayAmount(10, "IDR", 0)).toBeNull();
    expect(toDisplayAmount(10, "IDR", Number.NaN)).toBeNull();
  });
});

describe("formatMoney", () => {
  it("formats USD with two decimals", () => {
    expect(formatMoney(1234.5, "USD", null)).toBe("$1,234.50");
  });

  it("formats IDR with no decimals and the rupiah symbol", () => {
    const text = formatMoney(2, "IDR", 18375);
    expect(text).toContain("36.750");
    expect(text).toMatch(/Rp/);
  });

  it("shows a dash for missing values rather than zero", () => {
    expect(formatMoney(null, "USD", null)).toBe("—");
    expect(formatMoney(undefined, "USD", null)).toBe("—");
    expect(formatMoney(Number.NaN, "USD", null)).toBe("—");
    expect(formatMoney(5, "IDR", null)).toBe("—");
  });
});
