import type { StoreSeo } from "./storeSeo";
export type Store = StoreSeo & { name: string; initial: string; tone: string; discount: string; count: string; /** True when the best figure is cashback rather than a discount. */ cashback?: boolean; websiteUrl?: string; summary?: string; about?: string; products?: string; shipping?: string; payment?: string; returnsPolicy?: string; faq?: string; logoUrl?: string };
export type Coupon = {
  /** Database id of a live coupon; absent for demo coupons. */
  id?: string;
  logoUrl?: string;
  isDemo?: boolean;
  websiteUrl?: string;
  terms?: string;
  expiresAt?: string | null;
  verifiedAt?: string | null;
  createdAt?: string | null;
  /** When a shopper last pressed "عرض الكوبون", within the last 30 days. */
  lastClickAt?: string | null;
  store: string;
  initial: string;
  title: string;
  description: string;
  discount: string;
  code: string;
  uses: string;
  state: string;
  tone: string;
  verified: string;
  category: string;
};
export function normalizeSearch(value: string) {
  return value
    .normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670ـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .toLowerCase()
    .trim();
}
// Words shoppers add around a store name ("كود خصم نون"); ignored when something else is typed.
const FILLER_WORDS = new Set(["كود", "كوبون", "كوبونات", "اكواد", "خصم", "عرض", "عروض", "متجر", "من"]);
const words = (value: string) => normalizeSearch(value).split(/[^\p{L}\p{N}%]+/u).filter(Boolean);
// "الفنون" also counts as "فنون".
const withoutArticle = (word: string) => word.replace(/^(?:وال|بال|ال|لل)(?=..)/, "");

/**
 * How well `value` matches the typed words: 3 when each one is a whole word, 2 when a word
 * starts with it, 1 when a longer query (4+ letters) sits inside a word, 0 for no match.
 * Short queries never match the middle of a word, so "نون" does not find "الفنون".
 */
export function searchRank(value: string, query: string): number {
  const typed = words(query);
  const meaningful = typed.filter(word => !FILLER_WORDS.has(word));
  const terms = meaningful.length ? meaningful : typed;
  if (!terms.length) return 3;
  const inValue = words(value);
  return Math.min(...terms.map(term => {
    const bare = withoutArticle(term);
    let rank = 0;
    for (const word of inValue) {
      if (word === term || withoutArticle(word) === bare) return 3;
      if (word.startsWith(term) || withoutArticle(word).startsWith(bare)) rank = 2;
      else if (!rank && term.length >= 4 && word.includes(term)) rank = 1;
    }
    return rank;
  }));
}
export function matchesSearch(value: string, query: string) {
  return searchRank(value, query) > 0;
}
/** Items that match, best matches first; the first text of an item counts more than the second. */
export function searchItems<T>(items: readonly T[], query: string, main: (item: T) => string, extra?: (item: T) => string): T[] {
  return items
    .map((item, index) => {
      const own = searchRank(main(item), query);
      return { item, index, rank: own ? own + 3 : extra ? searchRank(`${main(item)} ${extra(item)}`, query) : 0 };
    })
    .filter(entry => entry.rank > 0)
    .sort((a, b) => b.rank - a.rank || a.index - b.index)
    .map(entry => entry.item);
}
export function readSaved<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
export function saveLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
