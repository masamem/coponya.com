import { describe, expect, it } from "vitest";
import { countWithDigits, arabicDate, couponCount, offerCount, resultCount } from "./arabicCount";

describe("Arabic counts", () => {
  it("uses the right noun form for each number", () => {
    expect([1, 2, 3, 10, 11, 99, 100, 102, 103, 111].map(couponCount)).toEqual([
      "كوبون واحد", "كوبونان", "3 كوبونات", "10 كوبونات", "11 كوبوناً", "99 كوبوناً", "100 كوبون", "102 كوبون", "103 كوبونات", "111 كوبوناً",
    ]);
    expect(offerCount(17)).toBe("17 عرضاً");
    expect(resultCount(2)).toBe("نتيجتان");
    expect(couponCount(0)).toBe("لا كوبونات حالياً");
  });
  it("writes dates in Arabic and leaves other text alone", () => {
    expect(arabicDate("2026-12-31")).toBe("31 ديسمبر 2026");
    expect(arabicDate("2026-11-09T10:00:00Z")).toBe("9 نوفمبر 2026");
    expect(arabicDate("قريباً")).toBe("قريباً");
  });
  it("keeps the number first in list counts", () => {
    expect([0, 1, 2, 5, 11, 105].map((n) => countWithDigits(n, "كوبون", "كوبونات"))).toEqual(["0 كوبونات", "1 كوبون", "2 كوبون", "5 كوبونات", "11 كوبون", "105 كوبونات"]);
  });
});
