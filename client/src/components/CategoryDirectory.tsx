import { useState } from "react";
import { Link } from "wouter";
import { ChevronLeft, Search } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { couponCount, offerCount } from "@/lib/arabicCount";
import { matchesSearch, type Coupon } from "@/lib/catalog";

/** Coupons page in the coponsa.com style: totals, a search box and every category with its coupon and offer counts. */
export function CategoryDirectory({ names, coupons }: { names: string[]; coupons: Coupon[] }) {
  const [query, setQuery] = useState("");
  const rows = names.map((name) => {
    const inCategory = coupons.filter((c) => c.category === name);
    const withCode = inCategory.filter((c) => !!c.code).length;
    return { name, codes: withCode, offers: inCategory.length - withCode };
  });
  // Categories that have something come first; the empty ones are listed as coming soon.
  const isEmpty = (r: typeof rows[number]) => r.codes + r.offers === 0;
  const shown = rows.filter((r) => matchesSearch(r.name, query)).sort((a, b) => Number(isEmpty(a)) - Number(isEmpty(b)));
  return (
    <div className="category-directory">
      <dl className="category-directory__totals">
        <div><dt>إجمالي التصنيفات:</dt><dd>{names.length}</dd></div>
        <div><dt>الكوبونات والعروض:</dt><dd>{coupons.length}</dd></div>
      </dl>
      <h1>تصفح جميع التصنيفات</h1>
      <label className="category-directory__search">
        <Search size={18} aria-hidden="true" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="البحث في التصنيفات" aria-label="البحث في التصنيفات" />
      </label>
      <ul className="category-directory__list">
        {shown.map((r) => (
          <li key={r.name}>
            {isEmpty(r)
              ? <div className="category-directory__soon"><CategoryIcon name={r.name} /><span className="category-directory__text"><strong>{r.name}</strong>{" "}<span>قريباً</span></span></div>
              : <Link href={`/categories/${encodeURIComponent(r.name)}`}>
                <CategoryIcon name={r.name} />
                <span className="category-directory__text"><strong>{r.name}</strong>{" "}<span>{[r.codes && couponCount(r.codes), r.offers && offerCount(r.offers)].filter(Boolean).join(" · ")}</span></span>
                <ChevronLeft size={18} aria-hidden="true" className="category-directory__arrow" />
              </Link>}
          </li>
        ))}
      </ul>
      {!shown.length && <p className="category-directory__empty">لا يوجد تصنيف بهذا الاسم.</p>}
    </div>
  );
}
