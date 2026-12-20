import { describe, expect, it } from "vitest";
import {
  effectivePrice,
  discountPercent,
  formatMoney,
  initials,
  queryString,
  safeRedirectPath,
} from "@/lib/utils";

describe("marketplace utils", () => {
  it("uses the discounted price when present", () => {
    expect(effectivePrice({ price: 100, discountPrice: 70 })).toBe(70);
    expect(effectivePrice({ price: 100, discountPrice: null })).toBe(100);
  });

  it("computes an integer discount percentage", () => {
    expect(discountPercent({ price: 100, discountPrice: 75 })).toBe(25);
    expect(discountPercent({ price: 100, discountPrice: null })).toBe(0);
  });

  it("formats money", () => {
    expect(formatMoney(12.5)).toMatch(/\$12\.50/);
  });

  it("builds initials", () => {
    expect(initials("Rafiul Karim")).toBe("RK");
    expect(initials()).toBe("U");
  });

  it("serializes query params and skips empty values", () => {
    expect(queryString({ q: "ui kit", page: 2, empty: "" })).toBe("q=ui+kit&page=2");
  });

  it("rejects open-redirect paths", () => {
    expect(safeRedirectPath("/dashboard/buyer")).toBe("/dashboard/buyer");
    expect(safeRedirectPath("https://evil.test")).toBeNull();
    expect(safeRedirectPath("//evil.test")).toBeNull();
  });
});
