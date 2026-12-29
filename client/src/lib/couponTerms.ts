import { arabicDate } from "./arabicCount";

// Sentences the coupon window already covers elsewhere, or that aren't conditions.
const NOT_A_CONDITION = [/^لا يوجد تاريخ انتهاء/, /^راجع /, /^لا يحتاج العرض إلى كود/];

/**
 * The confirmed conditions of a coupon as short lines for its window, from the "terms" text:
 * "خصم 10% على المتجر. الحد الأدنى للطلب 300 ريال، وأقصى خصم 30 ريال. راجع ..." becomes
 * ["الحد الأدنى للطلب 300 ريال", "أقصى خصم 30 ريال"]. The end date comes from the coupon's own field.
 */
export function termLines(terms: string | undefined, expiresAt?: string | null): string[] {
  const lines = (terms || "").split(/\.(?=\s|$)/).flatMap(sentence => {
    const text = sentence.trim().replace(/^خصم \d+(?:[.,]\d+)?(?:%| ريال(?:اً)?) على المتجر\s*/, "");
    if (!text || NOT_A_CONDITION.some(rule => rule.test(text)) || (expiresAt && /^فترة العرض/.test(text))) return [];
    return text.split(/،\s*/)
      .map(part => part.trim().replace(/^و(?=أقصى|لا |بحد|بدون|ينتهي|يعمل)/, "").replace(/^يشمل الخصم /, "يشمل "))
      .filter(part => part && !(expiresAt && /^ينتهي في/.test(part)));
  });
  if (expiresAt) lines.push(`ينتهي في ${arabicDate(expiresAt)}`);
  return Array.from(new Set(lines));
}
