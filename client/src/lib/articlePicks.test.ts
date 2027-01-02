import { describe, expect, it } from "vitest";
import type { Coupon } from "./catalog";
import { articles } from "./articles";
import { articleCategories, articleCoupons, seasonalOrder } from "./articlePicks";
import { categories } from "./data";

const coupon = (store: string, category: string, discount = "10%"): Coupon => ({
  id: `${store}-${discount}`, store, category, discount, title: store, description: "", code: store, initial: "", tone: "", uses: "", state: "published", verified: "",
});
const slugs = (date: string) => seasonalOrder(articles, new Date(date)).map(a => a.slug);

describe("guide coupons", () => {
  it("only names real guides and categories", () => {
    for (const [slug, names] of Object.entries(articleCategories)) {
      expect(articles.some(a => a.slug === slug)).toBe(true);
      for (const name of names) expect(categories.some(c => c[0] === name)).toBe(true);
    }
  });
  it("takes one coupon from each fitting category before a second from any", () => {
    const list = [coupon("shoes", "الأحذية", "20%"), coupon("shoes2", "الأحذية", "15%"), coupon("dress", "الأزياء والملابس"), coupon("honey", "الغذاء", "50%")];
    expect(articleCoupons("online-clothing-stores-saudi", list).map(c => c.store)).toEqual(["dress", "shoes", "shoes2"]);
  });
  it("shows no unrelated coupon, and no store twice", () => {
    expect(articleCoupons("eid-beauty-shopping", [coupon("honey", "الغذاء")])).toEqual([]);
    expect(articleCoupons("use-coupon", [coupon("a", "الغذاء"), coupon("a", "العطور", "20%"), coupon("b", "الأحذية")]).map(c => c.id)).toEqual(["a-20%", "b-10%"]);
  });
});

describe("guide order", () => {
  it("moves summer and Eid guides to the end in December", () => {
    const order = slugs("2026-12-31T12:00:00Z");
    expect(order).toHaveLength(articles.length);
    expect(order.slice(-3).sort()).toEqual(["eid-beauty-shopping", "split-ac-shopping-guide", "summer-travel-essentials"]);
  });
  it("brings each one first in its season", () => {
    expect(slugs("2027-07-01T12:00:00Z").slice(0, 2)).toEqual(["summer-travel-essentials", "split-ac-shopping-guide"]);
    // Winter, and Rajab 1448
    expect(slugs("2027-01-02T12:00:00Z").slice(0, 2)).toEqual(["winter-camping-essentials", "ramadan-shopping-guide"]);
    // Ramadan 1448
    expect(slugs("2027-02-20T12:00:00Z")[0]).toBe("eid-beauty-shopping");
  });
});
