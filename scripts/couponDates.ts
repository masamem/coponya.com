import type { Coupon } from "../client/src/lib/catalog";

/** The latest day (YYYY-MM-DD) a coupon was added or checked: overall, per store and per category. */
export function couponDates(coupons: Pick<Coupon, "store" | "category" | "createdAt" | "verifiedAt">[]) {
  const byStore = new Map<string, string | undefined>();
  const byCategory = new Map<string, string | undefined>();
  let latest: string | undefined;
  const later = (a?: string, b?: string) => !a || (b && b > a) ? b : a;
  for (const coupon of coupons) {
    const day = [coupon.createdAt, coupon.verifiedAt].filter((d): d is string => !!d).map(d => d.slice(0, 10)).sort().pop();
    byStore.set(coupon.store, later(byStore.get(coupon.store), day));
    byCategory.set(coupon.category, later(byCategory.get(coupon.category), day));
    latest = later(latest, day);
  }
  return { byStore, byCategory, latest };
}
