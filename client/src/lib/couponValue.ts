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

/** Cashback comes back after the purchase, so it must not be presented as a price cut. */
export function isCashback(coupon: { title: string; description?: string }): boolean {
  return /استرداد\s+نقدي|كاش\s?باك|cash\s?back/i.test(`${coupon.title} ${coupon.description || ""}`);
}

/** The word that goes with a coupon's figure: "خصم" or "استرداد نقدي". */
export function benefitLabel(coupon: { title: string; description?: string }): "خصم" | "استرداد نقدي" {
  return isCashback(coupon) ? "استرداد نقدي" : "خصم";
}

/** Splits "خصم 10% على طلبك" into its repeated lead ("خصم 10% ") and the rest, for cards that already show the figure. */
export function splitTitle(coupon: { title: string; description?: string; discount: string }): { lead: string; rest: string } {
  const lead = `${benefitLabel(coupon)} ${coupon.discount} `;
  return coupon.discount && coupon.title.startsWith(lead) && coupon.title.length > lead.length + 3
    ? { lead, rest: coupon.title.slice(lead.length) }
    : { lead: "", rest: coupon.title };
}

/**
 * The coupon card's title. The card shows the figure once, as the big number, so the title
 * leaves it out and starts with a verb instead of reading as cut off (owner's request, 2026-12-31).
 */
export function cardTitle(coupon: { title: string; description?: string; discount: string }): string {
  const { lead, rest } = splitTitle(coupon);
  if (!lead) return rest;
  if (rest.startsWith("على ")) return `${isCashback(coupon) ? "استردّ جزءًا مما تدفعه" : "وفّر"} ${rest}`;
  if (rest.startsWith("من ")) return `${isCashback(coupon) ? "استردّ جزءًا من مشترياتك" : "وفّر على مشترياتك"} ${rest}`;
  return rest;
}
