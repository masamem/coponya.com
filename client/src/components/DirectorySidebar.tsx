/** Summary box beside the stores and categories lists, with the totals. */
export function DirectorySidebar({ page, total, coupons }: { page: "stores" | "categories"; total: number; coupons: number }) {
  const isStores = page === "stores";
  return (
    <aside className="category-directory__side" aria-label={isStores ? "ملخص المتاجر" : "ملخص التصنيفات"}>
      <div className="category-directory__card">
        <p className={`category-directory__card-title${isStores ? "" : " category-directory__card-title--mint"}`}>{isStores ? "جميع المتاجر" : "جميع التصنيفات"}</p>
        <dl className="category-directory__totals">
          <div><dt>{isStores ? "إجمالي المتاجر:" : "إجمالي التصنيفات:"}</dt><dd>{total}</dd></div>
          <div><dt>إجمالي الكوبونات والعروض:</dt><dd>{coupons}</dd></div>
        </dl>
      </div>
    </aside>
  );
}
