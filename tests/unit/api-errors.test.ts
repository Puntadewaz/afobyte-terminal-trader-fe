import { describe, expect, it } from "vitest";
import { getErrorMessage } from "@/lib/api-errors";
import { parseNumberInput } from "@/lib/format";

describe("getErrorMessage", () => {
  it("maps backend error codes to human messages", () => {
    expect(getErrorMessage({ code: "NOT_FOUND", message: "raw" })).toMatch(/no longer exists/);
    expect(getErrorMessage({ code: "UPSTREAM_ERROR", message: "raw" })).toMatch(/local Python server/);
  });

  it("falls back to the backend message for unknown codes", () => {
    expect(getErrorMessage({ code: "SOMETHING_NEW", message: "Custom detail" })).toBe("Custom detail");
  });

  it("uses Error messages and a generic fallback otherwise", () => {
    expect(getErrorMessage(new Error("boom"))).toBe("boom");
    expect(getErrorMessage(42)).toMatch(/Something went wrong/);
  });
});

describe("parseNumberInput", () => {
  it("returns null for empty or non-numeric input", () => {
    expect(parseNumberInput("")).toBeNull();
    expect(parseNumberInput("   ")).toBeNull();
    expect(parseNumberInput("abc")).toBeNull();
  });

  it("parses finite numbers", () => {
    expect(parseNumberInput("12.5")).toBe(12.5);
    expect(parseNumberInput("0")).toBe(0);
  });
});
