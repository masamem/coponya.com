import { describe, expect, it } from "vitest";
import { hideCodes, MASKED_CODE } from "./hideCodes";
import { mapCatalog } from "./liveCatalog";
import type { CouponRecord, StoreRecord } from "./backend";

describe("hiding coupon codes in page text", () => {
  it("masks whole-word codes in any letter case and leaves other text alone", () => {
    expect(hideCodes("استخدم كود COZY10 للحصول على خصم", ["COZY10"])).toBe(`استخدم كود ${MASKED_CODE} للحصول على خصم`);
    expect(hideCodes("code cozy10, then pay", ["COZY10"])).toBe(`code ${MASKED_CODE}, then pay`);
    expect(hideCodes("COZY100 and XCOZY10 stay", ["COZY10"])).toBe("COZY100 and XCOZY10 stay");
    expect(hideCodes("الكود A.B+1 هنا", ["A.B+1"])).toBe(`الكود ${MASKED_CODE} هنا`);
    expect(hideCodes("خصم 10% على كل شيء", ["10"])).toBe("خصم 10% على كل شيء");
    expect(hideCodes("", ["COZY10"])).toBe("");
  });

  it("masks codes in the public catalog's coupon and store text, but keeps the code itself", () => {
    const store: StoreRecord = { id: "s", name: "Gentle Coloring", initial: "G", tone: "olive", website_url: "https://gentlecoloring.com", active: true, faq: "ما الكود؟\nانسخ الكود COZY10 وأدخله عند الدفع.", summary: "وفّر مع COZY10" };
    const coupon: CouponRecord = { id: "1", store_id: "s", title: "خصم 10%", description: "استخدم كود COZY10 للحصول على خصم", discount: "10%", code: "COZY10", category: "كتب", terms: "COZY10 لمرة واحدة", expires_at: null, published: true, verified_at: null };
    const { coupons, stores } = mapCatalog([store], [coupon], "2026-12-13");
    expect(coupons[0].code).toBe("COZY10");
    expect(coupons[0].description).not.toContain("COZY10");
    expect(coupons[0].terms).not.toContain("COZY10");
    expect(stores[0].faq).not.toContain("COZY10");
    expect(stores[0].summary).toBe(`وفّر مع ${MASKED_CODE}`);
  });
});
