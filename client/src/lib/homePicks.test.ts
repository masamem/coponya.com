import { describe, expect, it } from "vitest";
import type { Coupon } from "./catalog";
import { homeCoupons, popularStores } from "./homePicks";

const NOW = Date.parse("2026-12-29T12:00:00Z");
const coupon = (store: string, discount: string, more: Partial<Coupon> = {}): Coupon => ({
  id: store, store, discount, title: `خصم ${discount}`, description: "", code: store, initial: "", tone: "", uses: "", state: "published", verified: "", category: "", createdAt: "2026-12-01", ...more,
});
const names = (list: Coupon[]) => list.map(c => c.store);

describe("homepage coupon sections", () => {
  it("puts the highest discount first and breaks ties by the latest click", () => {
    const { best } = homeCoupons([coupon("a", "10%"), coupon("b", "20%"), coupon("c", "10%", { lastClickAt: "2026-12-28T10:00:00Z" })], NOW);
    expect(names(best)).toEqual(["b", "c", "a"]);
  });
  it("never repeats a coupon between sections and shows each store once among the best", () => {
    const many = Array.from({ length: 20 }, (_, i) => coupon(`s${i}`, `${i + 1}%`, { expiresAt: i < 3 ? "2027-01-05" : null }));
    const { best, endingSoon, latest } = homeCoupons([...many, coupon("s19", "19%", { id: "second", code: "SECOND" })], NOW);
    const all = [...best, ...endingSoon, ...latest];
    expect([best.length, endingSoon.length, latest.length]).toEqual([6, 3, 6]);
    expect(new Set(all).size).toBe(all.length);
    expect(new Set(names(best)).size).toBe(6);
  });
  it("leaves out the ending-soon section for a single coupon, and coupons that end later", () => {
    const filler = Array.from({ length: 6 }, (_, i) => coupon(`f${i}`, "50%"));
    const one = homeCoupons([...filler, coupon("soon", "5%", { expiresAt: "2027-01-08" }), coupon("later", "5%", { expiresAt: "2027-04-30" })], NOW);
    expect(one.endingSoon).toEqual([]);
    expect(names(one.latest)).toContain("soon");
  });
});

describe("popular stores", () => {
  it("orders by the latest click and drops stores without a coupon", () => {
    const stores = [{ name: "a" }, { name: "b" }, { name: "empty" }, { name: "c" }];
    const order = popularStores(stores, [coupon("a", "5%"), coupon("b", "5%", { lastClickAt: "2026-12-20" }), coupon("c", "5%", { lastClickAt: "2026-12-28" })]);
    expect(order.map(s => s.name)).toEqual(["c", "b", "a"]);
  });
});
