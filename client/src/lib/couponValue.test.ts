import { describe, expect, it } from "vitest";
import { bestDiscount, couponKey, discountRank, isValidDiscount } from "./couponValue";

describe("coupon discount values", () => {
  it("accepts percents, fixed riyal amounts and an empty discount", () => {
    for (const v of ["10%", "100%", "12.5%", "10 ريال", "250.50 ريال", ""]) expect(isValidDiscount(v)).toBe(true);
    for (const v of ["101%", "10", "ريال 10", "10ريال", "abc"]) expect(isValidDiscount(v)).toBe(false);
  });
  it("ranks percents above fixed amounts above offers without a figure", () => {
    expect(["", "50 ريال", "5%", "20%"].sort((a, b) => discountRank(b) - discountRank(a))).toEqual(["20%", "5%", "50 ريال", ""]);
  });
  it("shows a store's best discount", () => {
    expect(bestDiscount(["5%", "20%", "10 ريال"])).toBe("20%");
    expect(bestDiscount(["10 ريال", "30 ريال", ""])).toBe("30 ريال");
    expect(bestDiscount([""])).toBe("");
    expect(bestDiscount([])).toBe("");
  });
  it("keys an offer without a code by its id", () => {
    expect(couponKey({ code: "SAVE", id: "1", store: "s", title: "t" })).toBe("SAVE");
    expect(couponKey({ code: "", id: "1", store: "s", title: "t" })).toBe("1");
  });
});
