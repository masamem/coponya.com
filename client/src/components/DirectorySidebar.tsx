import { Link } from "wouter";

/** Summary box beside the stores and categories lists: totals, plus links to both pages on the stores list. */
export function DirectorySidebar({ page, total, coupons }: { page: "stores" | "categories"; total: number; coupons: number }) {
  const isStores = page === "stores";
  return (
    <aside className="category-directory__side" aria-label={isStores ? "ملخص المتاجر" : "ملخص التصنيفات"}>
      <div className="category-directory__card">
        <p className="category-directory__card-title">{isStores ? "الكوبونات حسب المتجر" : "جميع التصنيفات"}</p>
        <dl className="category-directory__totals">
          <div><dt>{isStores ? "إجمالي المتاجر:" : "إجمالي التصنيفات:"}</dt><dd>{total}</dd></div>
          <div><dt>إجمالي الكوبونات والعروض:</dt><dd>{coupons}</dd></div>
        </dl>
      </div>
      {isStores && <nav className="category-directory__card category-directory__links" aria-label="تصفح الموقع">
        <Link href="/coupons">شاهد كل التصنيفات</Link>
        <Link href="/stores" aria-current="page">شاهد كل المتاجر</Link>
      </nav>}
    </aside>
  );
}
