import type { Coupon } from "./catalog";
import { storePath, storeSlug } from "./storeSlug";

/** Stores listed under «أكواد خصم المتاجر» in the footer, in reading order (first column, then second). */
const FOOTER_STORES: { slug: string; label: string }[] = [
  { slug: "areej", label: "كود خصم متجر أريج" },
  { slug: "al-odabaa", label: "كود خصم منصة الأدباء" },
  { slug: "bin-jaafar", label: "كود خصم بن جعفر" },
  { slug: "saq-flower", label: "كود خصم ساك فلاور" },
  { slug: "bayte-shop", label: "كود خصم بيتي شوب" },
  { slug: "noon", label: "كود خصم نون" },
  { slug: "dukhoun-alqurashi", label: "كود خصم دخون القرشي" },
  { slug: "kadi-outdoor", label: "كود خصم القاضي للرحلات" },
  { slug: "shifoon", label: "كود خصم شيفون ليدي" },
  { slug: "safwat-raheeg", label: "كود خصم صفوة رحيق" },
];

/** The catalog holds only visible stores and unexpired coupons, so a store without a live code drops out by itself. */
export function footerStoreLinks(coupons: Pick<Coupon, "store" | "code">[]): { href: string; label: string }[] {
  const live = new Map(coupons.filter(c => c.code).map(c => [storeSlug(c.store), c.store]));
  return FOOTER_STORES.flatMap(({ slug, label }) => {
    const store = live.get(slug);
    return store ? [{ href: storePath(store), label }] : [];
  });
}
