import { describe, expect, it } from "vitest";
import { termLines } from "./couponTerms";

describe("termLines", () => {
  it("keeps only the conditions, one per line", () => {
    expect(termLines("خصم 10% على المتجر. الحد الأدنى للطلب 300 ريال، وأقصى خصم 30 ريال، ولا يُجمع مع عروض أخرى. لا يوجد تاريخ انتهاء معلن. راجع تطبيق الخصم على الإجمالي قبل إتمام الطلب."))
      .toEqual(["الحد الأدنى للطلب 300 ريال", "أقصى خصم 30 ريال", "لا يُجمع مع عروض أخرى"]);
  });
  it("keeps a cap written in the same sentence as the discount", () => {
    expect(termLines("خصم 5% على المتجر بحد أقصى 50 ريال. لا يوجد تاريخ انتهاء معلن.")).toEqual(["بحد أقصى 50 ريال"]);
  });
  it("keeps what the discount is limited to", () => {
    expect(termLines("الخصم 20% على منتج اشتراك تميّز في تطبيق معلم (سنة) فقط.")).toEqual(["الخصم 20% على منتج اشتراك تميّز في تطبيق معلم (سنة) فقط"]);
  });
  it("shows the end date once, from the coupon's date", () => {
    expect(termLines("خصم 10% على المتجر. يشمل الخصم كل المنتجات للطلبات داخل السعودية، بدون حد أدنى، وينتهي في 8 يناير 2027.", "2027-01-08"))
      .toEqual(["يشمل كل المنتجات للطلبات داخل السعودية", "بدون حد أدنى", "ينتهي في 8 يناير 2027"]);
  });
  it("is empty when nothing is confirmed", () => {
    expect(termLines("خصم 10% على المتجر. لا يوجد تاريخ انتهاء معلن. راجع تطبيق الخصم.")).toEqual([]);
    expect(termLines(undefined)).toEqual([]);
  });
});
