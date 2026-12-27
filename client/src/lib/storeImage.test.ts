import { describe, expect, it } from "vitest";
import { arabicStoreName, bestCoupon, maskCode, storeImageSvg } from "./storeImage";
import type { Coupon } from "./catalog";

describe("store image", () => {
  it("masks codes so the full code never appears", () => {
    expect(maskCode("UYF89")).toBe("UY•••");
    expect(maskCode("M10")).toBe("M•••");
    expect(maskCode("AB")).toBe("A•••");
    expect(maskCode(null)).toBe("");
  });
  it("picks the Arabic name and the best coupon with a code", () => {
    expect(arabicStoreName("Bayte Shop - بيتي شوب")).toBe("بيتي شوب");
    const c = (code: string, discount: string) => ({ code, discount } as Coupon);
    expect(bestCoupon([c("", "50%"), c("A1", "10%"), c("B2", "20%")])?.code).toBe("B2");
  });
  it("writes the full code into the picture", () => {
    const svg = storeImageSvg({ name: "Bayte Shop - بيتي شوب", initial: "ب" }, { code: "UYF89", discount: "10%" }, null);
    expect(svg).toContain("UYF89");
    expect(svg).toContain("كود خصم بيتي شوب");
  });
  it("shrinks long codes and never calls a store without coupons active", () => {
    const store = { name: "Areej - متجر أريج", initial: "Ar" };
    const size = (code: string) => Number(/font-size="(\d+)" fill="#ffffff">[A-Z0-9]/.exec(storeImageSvg(store, { code, discount: "15%" }, null))![1]);
    expect(size("COPONYA2026")).toBeLessThan(size("LQYGI"));
    const empty = storeImageSvg(store, undefined, null);
    expect(empty).not.toContain("فعّال");
    expect(empty).not.toContain("كود الخصم");
  });
});
