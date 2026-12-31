import type { Coupon } from "./catalog";
import { termLines } from "./couponTerms";
import { discountRank } from "./couponValue";
import { safeOutboundUrl } from "./outbound";

/** How long after the visitor becomes free (no window open, and any privacy message answered) it appears. */
export const WELCOME_DELAY_MS = 4000;
/** How long the open phone card stays before it shrinks to the small tab. */
export const WELCOME_SHRINK_MS = 8000;
export const WELCOME_EVERY_MS = 7 * 24 * 60 * 60 * 1000;
export const WELCOME_KEY = "coponya-welcome-seen";

/** Today's date in Saudi time, as the database writes dates (YYYY-MM-DD). */
const riyadhDay = (now: number) => new Date(now + 3 * 3_600_000).toISOString().slice(0, 10);

type Candidate = Pick<Coupon, "id" | "store" | "code" | "isDemo" | "discount" | "expiresAt" | "verifiedAt" | "websiteUrl" | "logoUrl">;

/** Coupons good enough for "code of the day": live, checked, 10% or more, from a store with a logo; one per store. */
export function dailyCandidates<T extends Candidate>(coupons: readonly T[], now = Date.now()): T[] {
  const stores = new Set<string>();
  return coupons.filter(c => c.isDemo === false && !!c.code && !!c.verifiedAt && !!c.logoUrl
    && discountRank(c.discount) >= discountRank("10%") && !!safeOutboundUrl(c.websiteUrl)
    && (!c.expiresAt || c.expiresAt.slice(0, 10) >= riyadhDay(now)))
    .sort((a, b) => discountRank(b.discount) - discountRank(a.discount) || (a.id || "").localeCompare(b.id || ""))
    .filter(c => !stores.has(c.store) && !!stores.add(c.store));
}

/** The same coupon for everyone all day in Saudi time, and the next one tomorrow. */
export function couponOfTheDay<T extends Candidate>(coupons: readonly T[], now = Date.now()): T | null {
  const list = dailyCandidates(coupons, now);
  return list.length ? list[Math.floor(Date.parse(riyadhDay(now)) / 86_400_000) % list.length] : null;
}

/** True when this browser has not shown the ticket in the last week. A time in the future (a changed clock) is ignored. */
export function welcomeDue(saved: string | null, now = Date.now()): boolean {
  const at = Number(saved);
  return !saved || !Number.isFinite(at) || at > now || now - at >= WELCOME_EVERY_MS;
}

/** Short conditions for the ticket; the figure is already on its upper part. */
export function welcomeTerms(coupon: Pick<Coupon, "terms" | "expiresAt">): string[] {
  return termLines(coupon.terms, coupon.expiresAt).map(line => line.replace(/^استرداد نقدي بنسبة \S+ و(?=بحد)/, ""));
}
