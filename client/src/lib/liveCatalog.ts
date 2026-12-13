import type { Coupon } from "./catalog";
import type { CouponRecord, StoreRecord } from "./backend";
import { hideCodes } from "./hideCodes";
export function mapCatalog(storeRows: StoreRecord[], couponRows: CouponRecord[], today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Riyadh" }).format(new Date())) {
  const activeStores = storeRows.filter(s => s.active);
  const coupons: Coupon[] = couponRows.filter(c => c.published && (!c.expires_at || c.expires_at >= today) && activeStores.some(s => s.id === c.store_id)).map(c => {
    const store = activeStores.find(s => s.id === c.store_id)!;
    const hide = (text: string) => hideCodes(text, [c.code]);
    return { id: c.id, store: store.name, initial: store.initial, tone: store.tone, title: hide(c.title), description: hide(c.description), discount: c.discount, code: c.code, category: c.category, state: "published", uses: "", verified: c.verified_at ? "تمت المراجعة" : "", isDemo: false, logoUrl: store.logo_url || "", websiteUrl: store.website_url, terms: hide(c.terms), expiresAt: c.expires_at, verifiedAt: c.verified_at };
  });
  // Store pages must not give away a code either: mask every published code of the store.
  const stores = activeStores.map(s => ({ s, hide: (text: string | null | undefined) => hideCodes(text || "", coupons.filter(c => c.store === s.name).map(c => c.code)) })).map(({ s, hide }) => ({ name: s.name, initial: s.initial, tone: s.tone, discount: `${Math.max(0, ...coupons.filter(c => c.store === s.name).map(c => parseFloat(c.discount)))}%`, count: `${coupons.filter(c => c.store === s.name).length} كوبون`, websiteUrl: s.website_url, summary: hide(s.summary), about: hide(s.about), products: hide(s.products), shipping: hide(s.shipping), payment: hide(s.payment), returnsPolicy: hide(s.returns_policy), faq: hide(s.faq), logoUrl: s.logo_url || "", seoTitle: s.seo_title || "", metaDescription: hide(s.meta_description), primaryKeyword: s.primary_keyword || "", supportingKeywords: s.supporting_keywords || "", longTailKeywords: s.long_tail_keywords || "", articleIdeas: s.article_ideas || "" }));
  return { stores, coupons };
}
