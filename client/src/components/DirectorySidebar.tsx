import { Link } from "wouter";

/** Summary box beside the stores and categories lists: totals, then links to both pages. */
export function DirectorySidebar({ page, total, coupons }: { page: "stores" | "categories"; total: number; coupons: number }) {
  const isStores = page === "stores";
  return (
    <aside className="category-directory__side" aria-label={isStores ? "ملخص المتاجر" : "ملخص التصنيفات"}>
      <div className="category-directory__card">
        <p className="category-directory__card-title">{isStores ? "الكوبونات حسب المتجر" : "الكوبونات حسب التصنيف"}</p>
        <dl className="category-directory__totals">
          <div><dt>{isStores ? "إجمالي المتاجر:" : "إجمالي التصنيفات:"}</dt><dd>{total}</dd></div>
          <div><dt>إجمالي الكوبونات والعروض:</dt><dd>{coupons}</dd></div>
        </dl>
      </div>
      <nav className="category-directory__card category-directory__links" aria-label="تصفح الموقع">
        <Link href="/coupons" aria-current={isStores ? undefined : "page"}>شاهد كل التصنيفات</Link>
        <Link href="/stores" aria-current={isStores ? "page" : undefined}>شاهد كل المتاجر</Link>
      </nav>
    </aside>
  );
}
