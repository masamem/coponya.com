import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Coupon, Store } from "@/lib/catalog";
import { StoreArticle, StoreOverview } from "./StoreProfile";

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

describe("store links", () => {
  it("shows the code in the text in bold, without a link", () => {
    expect(render("الكود هو ABC10 الآن")).toContain('هو <bdi dir="ltr" class="cpn__code">ABC10</bdi> الآن');
  });

  it("opens the store from its logo only when the store has a safe link", () => {
    const overview = (websiteUrl?: string) => renderToStaticMarkup(<StoreOverview store={{ ...store, websiteUrl }} couponCount={1}/>);
    expect(overview("https://example.com/?ref=1")).toMatch(/<a class="[^"]*store-profile-logo" href="\/go\/areej" target="_blank" rel="nofollow sponsored/);
    expect(overview()).not.toContain("<a ");
  });
});
