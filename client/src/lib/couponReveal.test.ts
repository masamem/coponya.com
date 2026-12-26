import { describe, expect, it } from "vitest";
import { couponWindowUrl, readRevealNote } from "./couponReveal";

const note = (extra = {}) => JSON.stringify({ id: "a", copied: true, opened: true, at: 1000, ...extra });

describe("coupon window in a new tab", () => {
  it("reopens the same page with the coupon's window", () => {
    expect(couponWindowUrl("https://coponya.com/stores/noon?x=1#faq", "abc")).toBe("https://coponya.com/stores/noon?x=1&coupon=abc");
  });
  it("confirms the copy only for the coupon that was just clicked", () => {
    expect(readRevealNote("a", note(), 2000)).toEqual({ copied: true, opened: true });
    expect(readRevealNote("a", note({ copied: false }), 2000)).toEqual({ copied: false, opened: true });
    expect(readRevealNote("b", note(), 2000)).toBeNull();
    expect(readRevealNote("a", note(), 60_000)).toBeNull();
    expect(readRevealNote("a", null)).toBeNull();
    expect(readRevealNote("a", "{broken")).toBeNull();
  });
});
