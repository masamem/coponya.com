// A coupon's discount is a percent ("10%"), a fixed amount ("10 ريال") or empty for an
// offer without a figure; its code may be empty for an offer reached through the store link.

const PERCENT = /^(100|\d{1,2})(\.\d{1,2})?%$/;
const AMOUNT = /^(\d{1,5}(?:\.\d{1,2})?) ريال$/;

/** True for the discount values the database accepts. */
export function isValidDiscount(value: string): boolean {
  return value === "" || (PERCENT.test(value) && parseFloat(value) <= 100) || AMOUNT.test(value);
}

/** Sort weight for "highest discount": percents by size, then fixed amounts, then offers without a figure. */
export function discountRank(value: string): number {
  if (PERCENT.test(value)) return 1_000_000 + parseFloat(value);
  const amount = AMOUNT.exec(value);
  return amount ? parseFloat(amount[1]) : 0;
}

/** A store's best discount: its highest percent, else its highest fixed amount, else "". */
export function bestDiscount(values: readonly string[]): string {
  const percents = values.filter(v => PERCENT.test(v)).map(v => parseFloat(v));
  if (percents.length) return `${Math.max(...percents)}%`;
  const amounts = values.map(v => AMOUNT.exec(v)).filter((m): m is RegExpExecArray => !!m).map(m => parseFloat(m[1]));
  return amounts.length ? `${Math.max(...amounts)} ريال` : "";
}

/** Stable key for lists and favorites: the code, or the coupon id for an offer without one. */
export function couponKey(coupon: { code: string; id?: string; store: string; title: string }): string {
  return coupon.code || coupon.id || `${coupon.store}:${coupon.title}`;
}
