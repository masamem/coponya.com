import { describe, it, expect, vi } from "vitest";
import { copyCouponCode, couponCopyOpensUrl } from "./couponAffiliate";

const noon = { code: "XXRMG", isDemo: false, store: "noon - نون", id: "3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90", websiteUrl: "https://s.noon.com/OoQcrZA2gGg?x=1" };
const tracked = "/go/noon?c=3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90";

describe("revealing a coupon opens the store's affiliate link", () => {
  it("opens the counted /go path for every real coupon with a safe store link", () => {
    expect(couponCopyOpensUrl(noon)).toBe(tracked);
    expect(couponCopyOpensUrl({ ...noon, id: undefined })).toBe("/go/noon");
    expect(couponCopyOpensUrl({ ...noon, store: "Gentle Coloring", websiteUrl: "https://gentlecoloring.com/?ref=coponya" })).toBe("/go/gentle-coloring?c=3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90");
    expect(couponCopyOpensUrl({ ...noon, isDemo: true })).toBeNull();
    expect(couponCopyOpensUrl({ ...noon, isDemo: undefined })).toBeNull();
    expect(couponCopyOpensUrl({ ...noon, websiteUrl: "http://s.noon.com/OoQcrZA2gGg" })).toBeNull();
    expect(couponCopyOpensUrl({ ...noon, websiteUrl: undefined })).toBeNull();
  });

  it("starts the copy before opening the tab, and reports both", async () => {
    const calls: string[] = [];
    const writeText = vi.fn(async (t: string) => { calls.push(`copy:${t}`); });
    const open = vi.fn((u: string) => { calls.push(`open:${u}`); });
    expect(await copyCouponCode(noon, { writeText, open })).toEqual({ copied: true, opened: true });
    expect(calls).toEqual(["copy:XXRMG", `open:${tracked}`]);
  });

  it("only copies for demo coupons and stores without a link", async () => {
    const open = vi.fn();
    expect(await copyCouponCode({ ...noon, isDemo: true }, { writeText: async () => {}, open })).toEqual({ copied: true, opened: false });
    expect(await copyCouponCode({ ...noon, websiteUrl: undefined }, { writeText: async () => {}, open })).toEqual({ copied: true, opened: false });
    expect(open).not.toHaveBeenCalled();
  });

  it("opens the store for offers without a code, copying nothing", async () => {
    const writeText = vi.fn(async () => {});
    const open = vi.fn();
    expect(await copyCouponCode({ ...noon, code: "" }, { writeText, open })).toEqual({ copied: false, opened: true });
    expect(writeText).not.toHaveBeenCalled();
  });

  it("still opens the store when the clipboard fails, including a synchronous throw", async () => {
    const open = vi.fn();
    expect(await copyCouponCode(noon, { writeText: () => { throw new Error("no clipboard"); }, open })).toEqual({ copied: false, opened: true });
    expect(await copyCouponCode(noon, { writeText: () => Promise.reject(new Error("denied")), open })).toEqual({ copied: false, opened: true });
    expect(open).toHaveBeenCalledTimes(2);
  });
});
