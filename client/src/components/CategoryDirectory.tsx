import { useState } from "react";
import { Link } from "wouter";
import { Search } from "lucide-react";
import { DirectorySidebar } from "@/components/DirectorySidebar";
import { countWithDigits } from "@/lib/arabicCount";
import { matchesSearch, type Coupon } from "@/lib/catalog";

/** Coupons page in the coponsa.com style: totals, a search box and every category with its coupon and offer counts. */
export function CategoryDirectory({ names, coupons }: { names: string[]; coupons: Coupon[] }) {
  const [query, setQuery] = useState("");
  const rows = names.map((name) => {
    const inCategory = coupons.filter((c) => c.category === name);
    const withCode = inCategory.filter((c) => !!c.code).length;
    return { name, codes: withCode, offers: inCategory.length - withCode };
  });
  const shown = rows.filter((r) => matchesSearch(r.name, query));
  // Categories with nothing yet are listed apart, by name only.
  const available = shown.filter((r) => r.codes + r.offers > 0);
  const soon = shown.filter((r) => r.codes + r.offers === 0);
  return (
    <div className="category-directory">
      <DirectorySidebar page="categories" total={names.length} coupons={coupons.length} />
      <div className="category-directory__main">
        <h2>تصفح جميع التصنيفات</h2>
        <label className="category-directory__search">
          <Search size={18} aria-hidden="true" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="البحث في التصنيفات" aria-label="البحث في التصنيفات" />
        </label>
        {available.length > 0 && <ul className="category-directory__list">
          {available.map((r) => (
            <li key={r.name}>
              <Link href={`/categories/${encodeURIComponent(r.name)}`}>
                <strong>{r.name}</strong>{" "}
                <span className="category-directory__counts">
                  <span>{countWithDigits(r.codes, "كوبون", "كوبونات")}</span>{" "}
                  <span>{countWithDigits(r.offers, "عرض", "عروض")}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>}
        {soon.length > 0 && <section className="category-directory__soon">
          <h3>تصنيفات قريباً</h3>
          <ul>{soon.map((r) => <li key={r.name}>{r.name}</li>)}</ul>
        </section>}
        {!shown.length && <p className="category-directory__empty">لا يوجد تصنيف بهذا الاسم.</p>}
      </div>
    </div>
  );
}
