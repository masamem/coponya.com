import type { Coupon } from "@/lib/catalog";

/**
 * The hidden-code button: a green "عرض الكوبون" cover with a diagonal cut that lets only
 * the code's first character show through. The rest of the code is not in the page text;
 * clicking opens the coupon's window in a new tab, where "نسخ" copies it, and the store in this one.
 * It stays covered afterwards too, so the code is always taken from the window.
 */
export function CodePeekButton({ coupon, onReveal, className = "", label }: {
  coupon: Coupon; onReveal: (coupon: Coupon) => void; className?: string; label?: string;
}) {
  return <button type="button" className={`code-peek ${className}`} onClick={() => onReveal(coupon)} aria-label={label}>
    <span className="code-peek__code" dir="ltr" aria-hidden="true">{coupon.code.trim().charAt(0)}</span>
    <span className="code-peek__cover">عرض الكوبون</span>
  </button>;
}
