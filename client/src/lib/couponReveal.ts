import type { Coupon } from "./catalog";
import { couponCopyOpensUrl } from "./couponAffiliate";

/** What a click already did: copied the code, opened the store in another tab. */
export type CouponReveal = { copied: boolean; opened: boolean };

const OPENED = "opened";

/** The page the shopper is on, set to open this coupon's window and to say the store is already open. */
export function couponWindowUrl(page: string, couponId: string): string {
  const url = new URL(page);
  url.searchParams.set("coupon", couponId);
  url.searchParams.set(OPENED, "1");
  url.hash = "";
  return url.toString();
}

/** Reads ?coupon=<id>; `url` is the address without the one-time "store is open" mark. */
export function readCouponLink(page: string): { id: string | null; opened: boolean; url: string } {
  const url = new URL(page);
  const opened = url.searchParams.has(OPENED);
  url.searchParams.delete(OPENED);
  return { id: url.searchParams.get("coupon"), opened, url: url.toString() };
}

type RevealDeps = { page?: string; open?: (url: string) => Window | null; leave?: (url: string) => void };

/**
 * Works like coupons.com and coponsa.com (owner's request, 2026-12-30): the same page opens in a
 * new tab, in front, with the coupon's window, while this tab goes to the store.
 * Returns false, having done nothing, when there is no store to open or the browser blocked the
 * new tab; the caller then shows the window here.
 */
export function revealInNewTab(
  coupon: Pick<Coupon, "id" | "store" | "isDemo" | "websiteUrl">,
  {
    page = window.location.href,
    // No "noopener" here: with it the browser never says whether the tab was blocked.
    open = url => window.open(url, "_blank"),
    leave = url => window.location.assign(url),
  }: RevealDeps = {},
): boolean {
  const storeUrl = couponCopyOpensUrl(coupon);
  if (!storeUrl || !coupon.id) return false;
  const tab = open(couponWindowUrl(page, coupon.id));
  if (!tab) return false;
  // The store must not be reachable from the coupon's tab.
  tab.opener = null;
  leave(storeUrl);
  return true;
}
