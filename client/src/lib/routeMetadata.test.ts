import { describe, expect, it } from "vitest";
import { pathFromSegments, routeMetadata } from "./routeMetadata";
import { categories, renamedCategories } from "./data";
import type { Store } from "./catalog";

const stores: Store[] = [
  { name: "noon - نون", initial: "ن", tone: "olive", discount: "10%", count: "1 كوبون", faq: "كيف أستخدم الكود؟\nانسخه وأدخله عند الدفع." },
  { name: "صيدلية النهدي", initial: "ص", tone: "olive", discount: "5%", count: "1 كوبون", seoTitle: "عنوان مخصص" },
];

describe("server route metadata", () => {
  it("builds browser-style encoded paths from route segments", () => {
    expect(pathFromSegments()).toBe("/");
    expect(pathFromSegments(["stores", "noon"])).toBe("/stores/noon");
    expect(pathFromSegments(["stores", "صيدلية-النهدي"])).toBe("/stores/" + encodeURIComponent("صيدلية-النهدي"));
    expect(pathFromSegments(["stores", encodeURIComponent("صيدلية-النهدي")])).toBe("/stores/" + encodeURIComponent("صيدلية-النهدي"));
  });
  it("gives store pages their own indexable metadata and structured data", () => {
    const meta = routeMetadata("/stores/noon", stores);
    expect(meta).toMatchObject({ kind: "page", path: "/stores/noon", noindex: false, title: expect.stringMatching(/^كود خصم نون وكوبونات المتجر 20\d\d \| كوبونيا$/) });
    expect(JSON.stringify(meta.kind === "page" && meta.schema)).toContain("FAQPage");
    expect(routeMetadata(pathFromSegments(["stores", "صيدلية-النهدي"]), stores)).toMatchObject({ kind: "page", title: expect.stringMatching(/^عنوان مخصص 20\d\d$/) });
  });
  it("redirects legacy full-name store links and 404s unknown stores", () => {
    expect(routeMetadata(pathFromSegments(["stores", "noon - نون"]), stores)).toEqual({ kind: "redirect", to: "/stores/noon" });
    expect(routeMetadata("/stores/missing", stores)).toEqual({ kind: "not-found" });
  });
  it("keeps demo store pages and personal pages out of the index", () => {
    expect(routeMetadata("/stores/noon", null)).toMatchObject({ kind: "page", noindex: true });
    for (const path of ["/favorites", "/account", "/report", "/admin", "/search"]) {
      expect(routeMetadata(path, stores)).toMatchObject({ kind: "page", noindex: true });
    }
  });
  it("indexes listing, blog and legal pages, and 404s unknown routes", () => {
    for (const path of ["/", "/stores", "/coupons", "/categories", "/deals", "/ramadan", "/blog", "/blog/use-coupon", "/privacy"]) {
      expect(routeMetadata(path, stores)).toMatchObject({ kind: "page", noindex: false });
    }
    expect(routeMetadata("/blog/missing", stores)).toEqual({ kind: "not-found" });
    expect(routeMetadata("/nothing-here", stores)).toEqual({ kind: "not-found" });
    expect(routeMetadata("/stores/noon/extra", stores)).toEqual({ kind: "not-found" });
  });
  it("points /categories at /coupons and keeps empty categories out of the index", () => {
    expect(routeMetadata("/categories", stores)).toMatchObject({ canonical: "/coupons" });
    const path = pathFromSegments(["categories", "الأزياء والملابس"]);
    expect(routeMetadata(path, stores, [{ category: "الأزياء والملابس" }])).toMatchObject({ noindex: false });
    expect(routeMetadata(path, stores, [{ category: "المنزل والأثاث" }])).toMatchObject({ noindex: true });
  });
  it("moves links to renamed categories to their new address", () => {
    const names = categories.map(([name]) => name);
    expect(routeMetadata(pathFromSegments(["categories", "المنزل"]), stores)).toEqual({ kind: "redirect", to: `/categories/${encodeURIComponent("المنزل والأثاث")}` });
    for (const [old, current] of Object.entries(renamedCategories)) {
      expect(names).not.toContain(old);
      expect(names).toContain(current);
    }
  });
});
