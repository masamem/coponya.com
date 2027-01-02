import type { Coupon } from "./catalog";
import { discountRank } from "./couponValue";

export const ARTICLE_COUPONS = 3;

/** Coupon categories that suit each guide, best match first. A guide that isn't listed is about shopping in general. */
export const articleCategories: Record<string, string[]> = {
  "winter-camping-essentials": ["الكشتات والرحلات"],
  "ramadan-shopping-guide": ["الغذاء", "البخور والعود", "العطور"],
  "summer-travel-essentials": ["السفر والفنادق", "الكشتات والرحلات"],
  "split-ac-shopping-guide": ["التسوق الشامل", "الإلكترونيات والأجهزة"],
  "online-clothing-stores-saudi": ["الأزياء والملابس", "الأحذية", "الكماليات"],
  "furniture-stores-shopping-guide": ["المنزل والأثاث", "التسوق الشامل"],
  "mens-essentials-shopping": ["مستلزمات الرجل", "الأحذية", "الكماليات"],
  "fashion-coupon-guide": ["الأزياء والملابس", "الأحذية", "مستلزمات الرجل"],
  "eid-beauty-shopping": ["الصحة والجمال", "العطور", "البخور والعود"],
  "home-appliance-offers": ["التسوق الشامل", "الإلكترونيات والأجهزة", "المنزل والأثاث"],
};

/** Up to three coupons for a guide, one per store: a coupon from each fitting category first, then more from the same ones. */
export function articleCoupons(slug: string, coupons: Coupon[]): Coupon[] {
  const byDiscount = [...coupons].sort((a, b) => discountRank(b.discount) - discountRank(a.discount));
  const wanted = articleCategories[slug] ?? Array.from(new Set(byDiscount.map(c => c.category)));
  const groups = wanted.map(name => {
    const stores = new Set<string>();
    return byDiscount.filter(c => c.category === name && !stores.has(c.store) && stores.add(c.store));
  });
  const picked: Coupon[] = [];
  for (let row = 0; picked.length < ARTICLE_COUPONS && groups.some(g => row < g.length); row++) {
    for (const group of groups) {
      const next = group[row];
      if (next && picked.length < ARTICLE_COUPONS && !picked.some(c => c.store === next.store)) picked.push(next);
    }
  }
  return picked;
}

type Season = { months: number[]; calendar: "gregorian" | "hijri" };
/** Guides tied to a time of year. Ramadan and Eid move every year, so their months are Hijri; the Ramadan guide is about buying ahead, so it leads in Rajab and Shaban. */
const seasons: Record<string, Season> = {
  "winter-camping-essentials": { calendar: "gregorian", months: [11, 12, 1] },
  "ramadan-shopping-guide": { calendar: "hijri", months: [7, 8] },
  "summer-travel-essentials": { calendar: "gregorian", months: [5, 6, 7, 8] },
  "split-ac-shopping-guide": { calendar: "gregorian", months: [4, 5, 6, 7, 8, 9] },
  "eid-beauty-shopping": { calendar: "hijri", months: [8, 9, 11, 12] },
};

const riyadhMonth = (now: Date, calendar: Season["calendar"]) => Number(new Intl.DateTimeFormat(
  calendar === "hijri" ? "en-u-ca-islamic-umalqura-nu-latn" : "en-u-ca-gregory-nu-latn", { month: "numeric", timeZone: "Asia/Riyadh" },
).formatToParts(now).find(part => part.type === "month")?.value);

/** Guides in season first, then the all-year ones, then those whose season is over or still to come. */
export function seasonalOrder<T extends { slug: string }>(items: T[], now = new Date()): T[] {
  const rank = ({ slug }: T) => {
    const season = seasons[slug];
    if (!season) return 1;
    return season.months.includes(riyadhMonth(now, season.calendar)) ? 0 : 2;
  };
  return items.map(item => ({ item, rank: rank(item) })).sort((a, b) => a.rank - b.rank).map(({ item }) => item);
}
