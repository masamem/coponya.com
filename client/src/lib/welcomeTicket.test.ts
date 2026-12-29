import { describe, expect, it } from "vitest";
import { WELCOME_EVERY_MS, welcomeCoupon, welcomeDue, welcomeTerms } from "./welcomeTicket";

const noon = { code: "CPY10", isDemo: false, discount: "10%", expiresAt: "2027-04-30", websiteUrl: "https://example.com/a" };
const day = (value: string) => Date.parse(value);

describe("welcomeCoupon", () => {
  it("finds the live coupon", () => expect(welcomeCoupon([{ ...noon, code: "X" }, noon], day("2026-12-29"))).toBe(noon));
  it("keeps it through its last day in Saudi time, then drops it", () => {
    expect(welcomeCoupon([noon], day("2027-04-30T20:59:00Z"))).toBe(noon);
    expect(welcomeCoupon([noon], day("2027-04-30T21:01:00Z"))).toBeNull();
  });
  it("skips demo coupons and stores without a safe link", () => {
    expect(welcomeCoupon([{ ...noon, isDemo: true }], 0)).toBeNull();
    expect(welcomeCoupon([{ ...noon, websiteUrl: "" }], 0)).toBeNull();
  });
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
