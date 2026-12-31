import { describe, expect, it } from "vitest";
import { benefitLabel, cardTitle, splitTitle, bestDiscount, couponKey, discountRank, isValidDiscount } from "./couponValue";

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

describe("cashback and repeated titles", () => {
  const noon = { title: "استرداد نقدي 10% من نون بحد أقصى 75 ريال", discount: "10%" };
  const siraj = { title: "خصم 10% على مشترياتك من سراج", discount: "10%" };
  it("labels cashback as cashback, not a discount", () => {
    expect(benefitLabel(noon)).toBe("استرداد نقدي");
    expect(benefitLabel(siraj)).toBe("خصم");
  });
  it("drops the figure from the title only when the title starts with it", () => {
    expect(splitTitle(siraj)).toEqual({ lead: "خصم 10% ", rest: "على مشترياتك من سراج" });
    expect(splitTitle(noon).rest).toBe("من نون بحد أقصى 75 ريال");
    expect(splitTitle({ title: "تسوّق من مفتاحي", discount: "" }).rest).toBe("تسوّق من مفتاحي");
  });
  it("writes the card title without the figure, as a full phrase", () => {
    expect(cardTitle(siraj)).toBe("وفّر على مشترياتك من سراج");
    expect(cardTitle({ title: "خصم 10 ريال على دورات معهد هدف", discount: "10 ريال" })).toBe("وفّر على دورات معهد هدف");
    expect(cardTitle(noon)).toBe("استردّ جزءًا من مشترياتك من نون بحد أقصى 75 ريال");
    expect(cardTitle({ title: "تسوّق من مفتاحي", discount: "" })).toBe("تسوّق من مفتاحي");
  });
});
