import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Coupon, Store } from "@/lib/catalog";
import { StoreArticle } from "./StoreProfile";

const store = { name: "Areej - متجر أريج", initial: "A", tone: "", count: "" } as unknown as Store;
const coupon = { id: "1", code: "ABC10", discount: "10%" } as unknown as Coupon;
const render = (about: string, coupons: Coupon[] = [coupon]) =>
  renderToStaticMarkup(<StoreArticle store={{ ...store, about }} related={[]} coupon={coupons[0]} coupons={coupons} onReveal={() => {}} />);
const ticket = 'id="store-code-card"';

describe("store article ticket", () => {
  it("answers the question first and puts the ticket after the store's own steps", () => {
    const html = render("الجواب\n\n### كيف تستخدم الكود؟\n1. خطوة أولى\n2. خطوة ثانية\n\n### نصائح\n- نصيحة\n\n1. قائمة أخرى");
    const order = ["ما هو كود خصم أريج", "الجواب", "خطوة ثانية", ticket, "نصائح"].map(part => html.indexOf(part));
    expect(order.every(at => at >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(html.split(ticket)).toHaveLength(2);
    expect(html).not.toContain("تفاصيل حول");
  });

  it("falls back to the general steps when the store text has none", () => {
    for (const about of ["", "نص بلا خطوات"]) {
      const html = render(about);
      expect(html.split(ticket)).toHaveLength(2);
      expect(html.indexOf(ticket)).toBeGreaterThan(html.indexOf("أدخل الكود في خانة الخصم"));
    }
  });

  it("shows no ticket for a store without coupons", () => {
    const html = render("نص\n\n1. خطوة", []);
    expect(html).not.toContain(ticket);
    expect(html).toContain("تفاصيل حول أريج");
  });
});
