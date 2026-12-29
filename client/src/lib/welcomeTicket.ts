import type { Coupon } from "./catalog";
import { termLines } from "./couponTerms";
import { safeOutboundUrl } from "./outbound";

/** The coupon shown in the welcome ticket. When it is unpublished or expired, no ticket appears. */
export const WELCOME_CODE = "CPY10";
/** How long after the visitor becomes free (privacy message answered, no window open) it appears. */
export const WELCOME_DELAY_MS = 4000;
/** How long the open phone card stays before it shrinks to the small tab. */
export const WELCOME_SHRINK_MS = 8000;
export const WELCOME_EVERY_MS = 7 * 24 * 60 * 60 * 1000;
export const WELCOME_KEY = "coponya-welcome-seen";

/** Today's date in Saudi time, as the database writes dates (YYYY-MM-DD). */
const riyadhDay = (now: number) => new Date(now + 3 * 3_600_000).toISOString().slice(0, 10);

type Candidate = Pick<Coupon, "code" | "isDemo" | "discount" | "expiresAt" | "websiteUrl">;
export function welcomeCoupon<T extends Candidate>(coupons: readonly T[], now = Date.now()): T | null {
  return coupons.find(c => c.code === WELCOME_CODE && c.isDemo === false && !!c.discount
    && !!safeOutboundUrl(c.websiteUrl) && (!c.expiresAt || c.expiresAt.slice(0, 10) >= riyadhDay(now))) ?? null;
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
