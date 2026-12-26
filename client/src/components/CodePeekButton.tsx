import { useContext } from "react";
import { RevealedCoupon } from "@/lib/couponReveal";
import type { Coupon } from "@/lib/catalog";

/**
 * The hidden-code button: a green "عرض الكوبون" cover with a diagonal cut that lets only
 * the code's first character show through. The rest of the code is not in the page text;
 * clicking opens the coupon's window, where "نسخ" copies it and opens the store's link.
 * Once revealed, the button shows the full code.
 */
export function CodePeekButton({ coupon, onReveal, className = "", label }: {
  coupon: Coupon; onReveal: (coupon: Coupon) => void; className?: string; label?: string;
}) {
  const revealed = useContext(RevealedCoupon);
  if (coupon.id && coupon.id === revealed) return <button type="button" className={`code-peek code-peek--open ${className}`} onClick={() => onReveal(coupon)} aria-label={`كود ${coupon.store}: ${coupon.code}. افتح نافذة الكوبون لنسخه`}>
    <span className="code-peek__cover" dir="ltr">{coupon.code}</span>
  </button>;
  return <button type="button" className={`code-peek ${className}`} onClick={() => onReveal(coupon)} aria-label={label}>
    <span className="code-peek__code" dir="ltr" aria-hidden="true">{coupon.code.trim().charAt(0)}</span>
    <span className="code-peek__cover">عرض الكوبون</span>
  </button>;
}
