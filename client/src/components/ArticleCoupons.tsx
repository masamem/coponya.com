import { Link } from "wouter";
import { useCatalog } from "@/contexts/CatalogContext";
import { articleCategories, articleCoupons } from "@/lib/articlePicks";
import type { Coupon } from "@/lib/catalog";
import { benefitLabel, couponKey } from "@/lib/couponValue";
import { storeShortName } from "@/lib/storeName";
import { storePath } from "@/lib/storeSlug";
import { CodePeekButton } from "./CodePeekButton";
import { StoreLogo } from "./StoreLogo";
import "./ArticleCoupons.css";

/** Coupons that suit a guide, shown inside its text: each store links to its own page. */
export function ArticleCoupons({ slug, onReveal }: { slug: string; onReveal: (coupon: Coupon) => void }) {
  const { coupons } = useCatalog();
  const picks = articleCoupons(slug, coupons);
  if (!picks.length) return null;
  return <aside className="article-coupons" aria-labelledby="article-coupons-title">
    <h2 id="article-coupons-title">{articleCategories[slug] ? "كوبونات تناسب هذا الدليل" : "كوبونات متاحة الآن"}</h2>
    <ul>{picks.map(c => {
      const store = storeShortName(c.store);
      return <li key={couponKey(c)}>
        <Link href={storePath(c.store)} className="article-coupons__store">
          <StoreLogo initial={c.initial} tone={c.tone} logoUrl={c.logoUrl}/>
          <span><strong>{store}</strong>{" "}<small>{c.discount ? `${benefitLabel(c)} ${c.discount}` : "عرض خاص"}</small></span>
        </Link>
        {c.code
          ? <CodePeekButton coupon={c} onReveal={onReveal} className="article-coupons__cta" label={`عرض الكوبون: ${c.title}`}/>
          : <button type="button" className="button button--primary article-coupons__cta" onClick={() => onReveal(c)} aria-label={`اذهب للعرض: ${c.title}`}>اذهب للعرض</button>}
      </li>;
    })}</ul>
  </aside>;
}

/** Links to the guide's coupon categories, leaving out the ones with no coupon today. */
export function ArticleCategoryLinks({ slug }: { slug: string }) {
  const { coupons } = useCatalog();
  const names = (articleCategories[slug] ?? []).filter(name => coupons.some(c => c.category === name));
  if (!names.length) return null;
  return <nav className="article-categories" aria-label="تصنيفات مرتبطة بالدليل">{names.map(name =>
    <Link key={name} href={`/categories/${encodeURIComponent(name)}`}>{`كوبونات ${name}`}</Link>)}</nav>;
}
