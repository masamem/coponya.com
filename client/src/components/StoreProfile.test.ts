import { describe, expect, it } from "vitest";
import type { Coupon } from "@/lib/catalog";
import { storeHeading } from "./StoreProfile";

const coupon = (extra: Partial<Coupon>) => ({ title: "خصم 5% على مشترياتك", description: "", discount: "5%", code: "ABC", ...extra }) as Coupon;
const heading = (name: string, count: number, best?: Coupon) => storeHeading({ name }, count, best);

describe("store page heading", () => {
  it("names the store in Arabic with its discount", () => {
    expect(heading("Al Odabaa - منصة الأدباء", 1, coupon({}))).toBe("كود خصم منصة الأدباء 5%");
    expect(heading("shein", 3, coupon({ discount: "20%" }))).toBe("كود خصم shein حتى 20%");
  });
  it("never presents cashback as a discount, or an offer as a code", () => {
    expect(heading("noon - نون", 1, coupon({ title: "10% استرداد نقدي من نون", discount: "10%" }))).toBe("كود خصم نون");
    expect(heading("X - متجر", 1, coupon({ code: "", discount: "" }))).toBe("عروض متجر");
    expect(heading("X - متجر", 0)).toBe("دليل متجر متجر");
  });
});
