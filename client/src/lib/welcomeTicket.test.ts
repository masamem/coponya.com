import { describe, expect, it } from "vitest";
import { WELCOME_EVERY_MS, couponOfTheDay, dailyCandidates, welcomeDue, welcomeTerms } from "./welcomeTicket";

const base = { id: "a", store: "A", code: "X1", isDemo: false, discount: "10%", expiresAt: null, verifiedAt: "2026-12-01", websiteUrl: "https://example.com/a", logoUrl: "/a.png" };
const day = (value: string) => Date.parse(value);
const now0 = day("2026-12-29T12:00:00Z");

describe("code of the day", () => {
  it("keeps only live, checked coupons of 10% or more, one per store", () => {
    const list = [base, { ...base, id: "b" }, { ...base, id: "c", store: "C", discount: "5%" }, { ...base, id: "d", store: "D", verifiedAt: null },
      { ...base, id: "e", store: "E", isDemo: true }, { ...base, id: "f", store: "F", websiteUrl: "" }, { ...base, id: "g", store: "G", expiresAt: "2026-12-28" }, { ...base, id: "h", store: "H", discount: "20%" }];
    expect(dailyCandidates(list, now0).map(c => c.id)).toEqual(["h", "a"]);
  });
  it("stays the same all day in Saudi time and changes the next day", () => {
    const list = ["A", "B", "C"].map(store => ({ ...base, id: store, store }));
    const at = (value: string) => couponOfTheDay(list, day(value))!.id;
    expect(at("2026-12-28T21:00:00Z")).toBe(at("2026-12-29T20:59:00Z"));
    expect(at("2026-12-29T21:00:00Z")).not.toBe(at("2026-12-29T20:59:00Z"));
  });
  it("is empty without a fitting coupon", () => expect(couponOfTheDay([], now0)).toBeNull());
});

describe("welcomeDue", () => {
  const now = day("2026-12-29");
  it("shows once a week", () => {
    expect(welcomeDue(null, now)).toBe(true);
    expect(welcomeDue(String(now - 1000), now)).toBe(false);
    expect(welcomeDue(String(now - WELCOME_EVERY_MS), now)).toBe(true);
  });
  it("recovers from a bad or future saved time", () => {
    expect(welcomeDue("abc", now)).toBe(true);
    expect(welcomeDue(String(now + 1000), now)).toBe(true);
  });
});

it("keeps the cap and the end date, without repeating the figure", () => {
  expect(welcomeTerms({ terms: "استرداد نقدي بنسبة 10% وبحد أقصى 75 ريال. فترة العرض من 22 أبريل 2025 إلى 30 أبريل 2027. راجع أهلية المنتجات والشروط لدى نون قبل إتمام الطلب.", expiresAt: "2027-04-30" }))
    .toEqual(["بحد أقصى 75 ريال", "ينتهي في 30 أبريل 2027"]);
});
