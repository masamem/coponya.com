import { describe, expect, it } from "vitest";
import { storeShortName, titleYear, withTitleYear } from "./storeName";

describe("store display name", () => {
  it("keeps only the Arabic name, without a leading متجر", () => {
    expect(storeShortName("Areej - متجر أريج")).toBe("أريج");
    expect(storeShortName("Kadi Outdoor - القاضي للرحلات")).toBe("القاضي للرحلات");
    expect(storeShortName("shein")).toBe("shein");
    expect(storeShortName("متجر")).toBe("متجر");
  });
});

describe("title year", () => {
  it("shows the coming year from December, in Saudi time", () => {
    expect(titleYear(Date.UTC(2026, 10, 30, 20, 59))).toBe(2026);
    expect(titleYear(Date.UTC(2026, 10, 30, 21))).toBe(2027);
    expect(titleYear(Date.UTC(2026, 11, 31, 21))).toBe(2027);
    expect(titleYear(Date.UTC(2027, 5, 1))).toBe(2027);
  });
  it("is added to or updated in search titles", () => {
    expect(withTitleYear("كود خصم بن جعفر 10% | كوبون تمور | كوبونيا", 2027)).toBe("كود خصم بن جعفر 2027 - 10% | كوبون تمور | كوبونيا");
    expect(withTitleYear("كود خصم جنتل كولورينغ COZY10 | كتب", 2027)).toBe("كود خصم جنتل كولورينغ 2027 - COZY10 | كتب");
    expect(withTitleYear("كود خصم ستايلش ون | كوبون أشمغة", 2027)).toBe("كود خصم ستايلش ون 2027 | كوبون أشمغة");
    expect(withTitleYear("كود خصم شي ان SHEIN وكوبونات 2026 | كوبونيا", 2027)).toBe("كود خصم شي ان SHEIN وكوبونات 2027 | كوبونيا");
  });
});
