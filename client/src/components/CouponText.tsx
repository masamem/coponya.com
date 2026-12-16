import { Fragment } from "react";
import type { Coupon } from "@/lib/catalog";
import { MASKED_CODE } from "@/lib/hideCodes";
import { couponCopyOpensUrl } from "@/lib/couponAffiliate";

/**
 * Coupon text with the masked code (••••••) turned into a link that shows the real code.
 * Clicking it does what "عرض الكوبون" does: copies the code, opens the store through
 * Coponya's tracked /go link and shows the coupon window.
 */
export function CouponText({ coupon, text, onReveal }: { coupon: Coupon; text: string; onReveal: (coupon: Coupon) => void }) {
  if (!coupon.code || !text.includes(MASKED_CODE)) return <>{text}</>;
  const href = couponCopyOpensUrl(coupon) ?? undefined;
  const parts = text.split(MASKED_CODE);
  return <>{parts.map((part, index) => <Fragment key={index}>{part}{index < parts.length - 1 && <a
    className="coupon-code-link"
    href={href ?? "#"}
    target={href ? "_blank" : undefined}
    rel="nofollow sponsored noopener"
    dir="ltr"
    onClick={event => { event.preventDefault(); onReveal(coupon); }}
    aria-label={`نسخ كود ${coupon.code} وفتح ${coupon.store}`}
  >{coupon.code}</a>}</Fragment>)}</>;
}
