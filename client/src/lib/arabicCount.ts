/**
 * Arabic counted nouns: 1 → singular, 2 → dual, 3–10 → plural, 11–99 → singular accusative,
 * and round hundreds → singular. The number is left out for one and two.
 */
export function counted(n: number, one: string, two: string, few: string, many: string, hundred = many): string {
  if (n === 1) return one;
  if (n === 2) return two;
  const rest = n % 100;
  if (rest >= 3 && rest <= 10) return `${n} ${few}`;
  if (n > 0 && rest <= 2) return `${n} ${hundred}`;
  return `${n} ${many}`;
}

export const couponCount = (n: number) => n === 0 ? "لا كوبونات حالياً" : counted(n, "كوبون واحد", "كوبونان", "كوبونات", "كوبوناً", "كوبون");
export const offerCount = (n: number) => n === 0 ? "لا عروض حالياً" : counted(n, "عرض واحد", "عرضان", "عروض", "عرضاً", "عرض");
export const storeCount = (n: number) => n === 0 ? "لا متاجر" : counted(n, "متجر واحد", "متجران", "متاجر", "متجراً", "متجر");
export const resultCount = (n: number) => n === 0 ? "لا نتائج" : counted(n, "نتيجة واحدة", "نتيجتان", "نتائج", "نتيجة");
export const newOfferCount = (n: number) => counted(n, "عرض جديد", "عرضان جديدان", "عروض جديدة", "عرضاً جديداً", "عرض جديد");

const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

/** "2026-12-31" → "31 ديسمبر 2026"; anything that isn't a date comes back unchanged. */
export function arabicDate(date: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
  const month = m && MONTHS[Number(m[2]) - 1];
  return m && month ? `${Number(m[3])} ${month} ${m[1]}` : date;
}

/** Always starts with the number, so counts line up in a list: "1 كوبون", "5 كوبونات", "0 عروض". */
export const countWithDigits = (n: number, one: string, many: string) => `${n} ${n === 0 || (n % 100 >= 3 && n % 100 <= 10) ? many : one}`;
