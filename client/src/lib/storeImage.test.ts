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
  it("never writes the full code into the picture", () => {
    const svg = storeImageSvg({ name: "Bayte Shop - بيتي شوب", initial: "ب" }, { code: "UYF89", discount: "10%" }, null);
    expect(svg).not.toContain("UYF89");
    expect(svg).toContain("UY•••");
    expect(svg).toContain("كود خصم بيتي شوب");
  });
});
