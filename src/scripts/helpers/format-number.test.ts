import { describe, expect, it } from "vitest";
import { formatNumber } from "./format-number";

describe("formatNumber", () => {
  it("groups thousands for the default locale", () => {
    expect(formatNumber(1234567)).toMatch(/1\D234\D567/u);
  });

  it("honours an explicit locale", () => {
    expect(formatNumber(1234.5, "en-US")).toBe("1,234.5");
  });
});
