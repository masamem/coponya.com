import type { Coupon } from "./catalog";
import { daysLeft } from "./couponTime";
import { discountRank } from "./couponValue";

export const BEST_COUPONS = 8;
export const LATEST_COUPONS = 6;
export const POPULAR_STORES = 12;
const ENDING_WITHIN_DAYS = 14;
/** One coupon on its own does not make a section. */
const ENDING_MIN = 2;

const newestFirst = (a: string | null | undefined, b: string | null | undefined) => (b || "").localeCompare(a || "");

/**
 * The homepage's coupon sections, with no coupon in two of them:
 * - best: the highest discount of each store, equal ones by the latest "show coupon" click
 * - endingSoon: coupons that end within two weeks (empty when there are fewer than two)
 * - latest: the newest of the rest
 */
export function homeCoupons(coupons: Coupon[], now = Date.now()): { best: Coupon[]; endingSoon: Coupon[]; latest: Coupon[] } {
  const stores = new Set<string>();
  const best = [...coupons]
    .sort((a, b) => discountRank(b.discount) - discountRank(a.discount) || newestFirst(a.lastClickAt, b.lastClickAt))
    .filter(c => !stores.has(c.store) && stores.add(c.store))
    .slice(0, BEST_COUPONS);
  const rest = coupons.filter(c => !best.includes(c));
  const ending = rest
    .filter(c => { const left = daysLeft(c.expiresAt, now); return left !== null && left >= 0 && left <= ENDING_WITHIN_DAYS; })
    .sort((a, b) => (a.expiresAt || "").localeCompare(b.expiresAt || ""));
  const endingSoon = ending.length >= ENDING_MIN ? ending.slice(0, LATEST_COUPONS) : [];
  const latest = rest
    .filter(c => !endingSoon.includes(c))
    .sort((a, b) => newestFirst(a.createdAt, b.createdAt))
    .slice(0, LATEST_COUPONS);
  return { best, endingSoon, latest };
}

/** Stores with a coupon, the ones shoppers used most recently first. */
export function popularStores<T extends { name: string }>(stores: T[], coupons: Pick<Coupon, "store" | "lastClickAt">[]): T[] {
  const lastUsed = new Map<string, string>();
  for (const c of coupons) {
    const known = lastUsed.get(c.store) || "";
    lastUsed.set(c.store, (c.lastClickAt || "") > known ? c.lastClickAt! : known);
  }
  return stores
    .filter(store => lastUsed.has(store.name))
    .sort((a, b) => newestFirst(lastUsed.get(a.name), lastUsed.get(b.name)));
}
