import { describe, it, expect, vi } from "vitest";
import { couponWindowUrl, readCouponLink, revealInNewTab } from "./couponReveal";

const id = "3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90";
const coupon = { id, store: "noon - نون", isDemo: false, websiteUrl: "https://s.noon.com/x" };
const page = "https://coponya.com/stores/noon?utm_source=a#faq";

describe("عرض الكوبون opens the window in a new tab and the store in this one", () => {
  it("opens the coupon's tab first, then leaves for the counted store link", () => {
    const calls: string[] = [];
    const tab = { opener: {} } as unknown as Window;
    const done = revealInNewTab(coupon, { page, open: u => { calls.push(u); return tab; }, leave: u => { calls.push(u); } });
    expect(done).toBe(true);
    expect(calls).toEqual([`https://coponya.com/stores/noon?utm_source=a&coupon=${id}&opened=1`, `/go/noon?c=${id}`]);
    expect(tab.opener).toBeNull();
  });

  it("stays on the page when the new tab is blocked", () => {
    const leave = vi.fn();
    expect(revealInNewTab(coupon, { page, open: () => null, leave })).toBe(false);
    expect(leave).not.toHaveBeenCalled();
  });

  it("opens nothing for demo coupons and stores without a link", () => {
    const open = vi.fn();
    expect(revealInNewTab({ ...coupon, isDemo: true }, { page, open })).toBe(false);
    expect(revealInNewTab({ ...coupon, websiteUrl: undefined }, { page, open })).toBe(false);
    expect(open).not.toHaveBeenCalled();
  });

  it("tells the click's tab from a shared link, and drops the mark from the address", () => {
    expect(readCouponLink(couponWindowUrl(page, id))).toEqual({ id, opened: true, url: `https://coponya.com/stores/noon?utm_source=a&coupon=${id}` });
    expect(readCouponLink(`https://coponya.com/stores/noon?coupon=${id}`)).toMatchObject({ id, opened: false });
    expect(readCouponLink(page).id).toBeNull();
  });
});
