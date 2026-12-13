// Coupon codes stay hidden until the shopper presses "show code": that click copies the
// code and opens the store's tracked link, so the visit is credited to Coponya. Any code
// written into descriptions, terms or store text is masked before it reaches the page.
export const MASKED_CODE = "••••••";

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Replaces every listed code (whole word, any letter case) in `text` with a mask. */
export function hideCodes(text: string, codes: readonly string[]): string {
  const list = [...new Set(codes.map(code => code.trim()).filter(code => code.length >= 3))]
    .sort((a, b) => b.length - a.length);
  if (!text || !list.length) return text;
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.map(escape).join("|")})(?![\\p{L}\\p{N}])`, "giu");
  return text.replace(pattern, MASKED_CODE);
}
