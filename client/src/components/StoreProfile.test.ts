import { describe, expect, it } from "vitest";
import type { Coupon } from "@/lib/catalog";
import { storeHeading } from "./StoreProfile";

const now = Date.UTC(2026, 11, 26);
const coupon = (extra: Partial<Coupon>) => ({ title: "خصم 5% على مشترياتك", description: "", discount: "5%", code: "ABC", ...extra }) as Coupon;
const heading = (name: string, count: number, best?: Coupon) => storeHeading({ name }, count, best, count > 1, now);

describe("store page heading", () => {
  it("names the store in Arabic with its discount and month", () => {
    expect(heading("Al Odabaa - منصة الأدباء", 1, coupon({}))).toBe("كود خصم منصة الأدباء 5% – ديسمبر 2026");
    expect(heading("shein", 3, coupon({ discount: "20%" }))).toBe("كود خصم shein حتى 20% – ديسمبر 2026");
  });
  it("never presents cashback as a discount, or an offer as a code", () => {
    expect(heading("noon - نون", 1, coupon({ title: "10% استرداد نقدي من نون", discount: "10%" }))).toBe("كود خصم نون – ديسمبر 2026");
    expect(heading("X - متجر", 1, coupon({ code: "", discount: "" }))).toBe("عروض متجر – ديسمبر 2026");
    expect(heading("X - متجر", 0)).toBe("دليل متجر متجر");
  });
});
