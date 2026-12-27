import type { Coupon } from "./catalog";
import type { CouponRecord, LastClickRecord, StoreRecord } from "./backend";
import { hideCodes } from "./hideCodes";
import { bestDiscount, isCashback } from "./couponValue";
import { currentCategory } from "./data";
import { couponCount } from "./arabicCount";
export function mapCatalog(storeRows: StoreRecord[], couponRows: CouponRecord[], today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Riyadh" }).format(new Date()), lastClicks: LastClickRecord[] = []) {
  const clickedAt = new Map(lastClicks.map(row => [row.coupon_id, row.last_click_at]));
  const activeStores = storeRows.filter(s => s.active);
  const coupons: Coupon[] = couponRows.filter(c => c.published && (!c.expires_at || c.expires_at >= today) && activeStores.some(s => s.id === c.store_id)).map(c => {
    const store = activeStores.find(s => s.id === c.store_id)!;
    const code = c.code || "";
    const hide = (text: string) => hideCodes(text, [code]);
    return { id: c.id, store: store.name, initial: store.initial, tone: store.tone, title: hide(c.title), description: hide(c.description), discount: c.discount, code, category: currentCategory(c.category), state: "published", uses: "", verified: c.verified_at ? "تمت المراجعة" : "", isDemo: false, logoUrl: store.logo_url || "", websiteUrl: store.website_url, terms: hide(c.terms), expiresAt: c.expires_at, verifiedAt: c.verified_at, createdAt: c.created_at ?? null, lastClickAt: clickedAt.get(c.id) ?? null };
  });
  // Store text shows codes in full (user decision 2026-12-16): the store page turns each
  // code into a link that opens the coupon window and the tracked store link, like "عرض الكوبون".
  const stores = activeStores.map(s => {
    const own = coupons.filter(c => c.store === s.name);
    const discount = bestDiscount(own.map(c => c.discount));
    return { name: s.name, initial: s.initial, tone: s.tone, discount, cashback: !!discount && own.filter(c => c.discount === discount).every(isCashback), count: own.length ? couponCount(own.length) : "قريباً", websiteUrl: s.website_url, summary: s.summary || "", about: s.about || "", products: s.products || "", shipping: s.shipping || "", payment: s.payment || "", returnsPolicy: s.returns_policy || "", faq: s.faq || "", logoUrl: s.logo_url || "", seoTitle: s.seo_title || "", metaDescription: s.meta_description || "", primaryKeyword: s.primary_keyword || "", supportingKeywords: s.supporting_keywords || "", longTailKeywords: s.long_tail_keywords || "", articleIdeas: s.article_ideas || "" };
  });
  return { stores, coupons };
}
