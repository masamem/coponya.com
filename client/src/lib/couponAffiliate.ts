import type { Coupon } from "./catalog";
import { outboundPath, safeOutboundUrl } from "./outbound";

type OutboundCoupon = Pick<Coupon, "websiteUrl" | "isDemo" | "store" | "id">;

/**
 * Where revealing a real (non-demo) coupon takes the shopper, if anywhere:
 * Coponya's /go/<store> path, which counts the click and forwards to the store's
 * saved affiliate link unchanged. Demo coupons and stores without a safe link open nothing.
 */
export function couponCopyOpensUrl(coupon: OutboundCoupon): string | null {
  return coupon.isDemo === false && safeOutboundUrl(coupon.websiteUrl) ? outboundPath(coupon.store, coupon.id) : null;
}

type CopyDeps = { writeText?: (text: string) => Promise<void>; open?: (url: string) => void };

/**
 * Copies the code (when there is one) and opens the store's tracked link for real coupons.
 * The clipboard write starts first (while this page still has focus) and the tab opens
 * synchronously inside the click so popup blockers allow it.
 */
export async function copyCouponCode(
  coupon: OutboundCoupon & Pick<Coupon, "code">,
  {
    writeText = text => navigator.clipboard.writeText(text),
    open = url => { window.open(url, "_blank", "noopener,noreferrer"); },
  }: CopyDeps = {},
): Promise<{ copied: boolean; opened: boolean }> {
  let pending: Promise<void>;
  if (!coupon.code) pending = Promise.reject(new Error("no code"));
  else {
    try { pending = Promise.resolve(writeText(coupon.code)); } catch (error) { pending = Promise.reject(error); }
  }
  pending.catch(() => {});
  const url = couponCopyOpensUrl(coupon);
  if (url) open(url);
  try { await pending; return { copied: true, opened: !!url }; }
  catch { return { copied: false, opened: !!url }; }
}
