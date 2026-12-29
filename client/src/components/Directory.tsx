import { useState } from "react";
import { Link } from "wouter";
import { Search } from "lucide-react";
import { DirectorySidebar } from "@/components/DirectorySidebar";
import { countWithDigits } from "@/lib/arabicCount";
import { matchesSearch, type Coupon } from "@/lib/catalog";

export type DirectoryEntry = { key: string; name: string; href: string; coupons: Coupon[] };

const texts = {
  categories: { heading: "تصفح جميع التصنيفات", search: "البحث في التصنيفات", empty: "لا يوجد تصنيف بهذا الاسم." },
  stores: { heading: "", search: "تصفح جميع المتاجر", empty: "لا يوجد متجر بهذا الاسم." },
};

/** Categories and stores pages in the coponsa.com style: totals, a search box and every name with its coupon and offer counts.
 * The search looks in the key, which holds a store's full name (Arabic and English). */
export function Directory({ page, entries, total }: { page: "stores" | "categories"; entries: DirectoryEntry[]; total: number }) {
  const [query, setQuery] = useState("");
  const text = texts[page];
  const shown = entries.filter((e) => matchesSearch(e.key, query));
  // Names with nothing yet come last, with zero counts.
  const ordered = [...shown.filter((e) => e.coupons.length > 0), ...shown.filter((e) => !e.coupons.length)];
  return (
    <div className="category-directory">
      <DirectorySidebar page={page} total={entries.length} coupons={total} />
      <div className="category-directory__main">
        {text.heading && <h2>{text.heading}</h2>}
        <label className="category-directory__search">
          <Search size={18} aria-hidden="true" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={text.search} aria-label={text.search} />
        </label>
        {ordered.length > 0 && <ul className="category-directory__list">
          {ordered.map((e) => {
            const codes = e.coupons.filter((c) => !!c.code).length;
            return (
              <li key={e.key}>
                <Link href={e.href}>
                  <strong>{e.name}</strong>{" "}
                  <span className="category-directory__counts">
                    <span>{countWithDigits(codes, "كوبون", "كوبونات")}</span>{" "}
                    <span>{countWithDigits(e.coupons.length - codes, "عرض", "عروض")}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>}
        {!shown.length && <p className="category-directory__empty">{text.empty}</p>}
      </div>
    </div>
  );
}
