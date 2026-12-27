import { storeShortName } from "@/lib/storeName";
import { Link } from "wouter";
import { Search } from "lucide-react";
import type { Coupon, Store } from "@/lib/catalog";
import { benefitLabel, splitTitle } from "@/lib/couponValue";
import { storePath } from "@/lib/storeSlug";

/** Store page filter box (coponsa.com style): search plus a checkbox for each category this store has coupons in. */
export function StoreFilterPanel({ query, onQuery, categories, selected, onToggle }: {
  query: string; onQuery: (value: string) => void; categories: string[]; selected: string[]; onToggle: (name: string) => void;
}) {
  return <aside className="store-side store-side--filter" aria-label="فلتر الكوبونات">
    <h2>فلتر</h2>
    <label className="store-side__search"><Search size={16} aria-hidden="true"/><input value={query} onChange={e => onQuery(e.target.value)} placeholder="البحث" aria-label="ابحث في كوبونات المتجر"/></label>
    {categories.length > 0 && <fieldset>
      <legend>التصنيفات</legend>
      <div className="store-side__checks">{categories.map(name => <label key={name} className="store-side__check"><input type="checkbox" checked={selected.includes(name)} onChange={() => onToggle(name)}/> <span>{name}</span></label>)}</div>
    </fieldset>}
  </aside>;
}

/** Store facts and link lists under the filter: coupon/offer counts, similar stores, most popular stores. */
export function StoreInfoPanel({ store, codes, offers, similar, popular, coupons, onReveal }: {
  store: Store; codes: number; offers: number; similar: Store[]; popular: Store[]; coupons: Coupon[]; onReveal: (coupon: Coupon) => void;
}) {
  return <aside className="store-side store-side--info" aria-label={`معلومات عن ${storeShortName(store.name)}`}>
    {codes + offers > 0 && <section>
      <h2>مقتطفات عن {storeShortName(store.name)}</h2>
      <table className="store-side__facts"><tbody>
        <tr><th scope="row">عدد الكوبونات</th><td>{codes}</td></tr>
        <tr><th scope="row">عدد العروض</th><td>{offers}</td></tr>
      </tbody></table>
    </section>}
    {coupons.length > 0 && <section>
      <h2>كوبونات {storeShortName(store.name)}</h2>
      <ul>{coupons.map(c => <li key={c.id || c.title}><button type="button" onClick={() => onReveal(c)}>{c.discount ? `${c.code ? "كود " : ""}${benefitLabel(c)} ${c.discount}: ${splitTitle(c).rest}` : `عرض: ${c.title}`}</button></li>)}</ul>
    </section>}
    {similar.length > 0 && <section>
      <h2>كوبونات من متاجر مماثلة</h2>
      <ul>{similar.map(s => <li key={s.name}><Link href={storePath(s.name)}>كوبونات {storeShortName(s.name)}</Link></li>)}</ul>
    </section>}
    {popular.length > 0 && <section>
      <h2>المتاجر الأكثر شعبية</h2>
      <ul>{popular.map(s => <li key={s.name}><Link href={storePath(s.name)}>كوبونات {storeShortName(s.name)}</Link></li>)}</ul>
    </section>}
  </aside>;
}
