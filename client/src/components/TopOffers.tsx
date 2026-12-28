import { storeShortName } from "@/lib/storeName";
import { useState, type ReactNode } from "react";
import { couponKey, benefitLabel, splitTitle } from "@/lib/couponValue";
import { offerCount } from "@/lib/arabicCount";
import { storePath } from "@/lib/storeSlug";
import { CodePeekButton } from "./CodePeekButton";
import { Link } from "wouter";
import { Tag } from "lucide-react";
import { useCatalog } from "@/contexts/CatalogContext";
import type { Coupon } from "@/lib/catalog";
import { StoreLogo } from "./StoreLogo";
import { RiyalAmount } from "./RiyalAmount";

const PAGE = 8;

/** `only` limits the list to matching coupons; `intro` and `empty` replace the default texts for that list. */
export default function TopOffers({ onReveal, only, intro = "عروض وكوبونات في مكان واحد", empty }: { onReveal: (coupon: Coupon) => void; only?: (coupon: Coupon) => boolean; intro?: string; empty?: ReactNode }) {
  const { coupons, deals, stores, isLive, loading, error, reload } = useCatalog();
  const [category, setCategory] = useState("all");
  const [kind, setKind] = useState<"all" | "code" | "offer">("all");
  const [visible, setVisible] = useState(PAGE);
  const all = isLive || only ? coupons.filter(c => !only || only(c)).map(c => ({
    key: couponKey(c), brand: storeShortName(c.store), title: splitTitle(c).rest, fullTitle: c.title, label: benefitLabel(c) as string,
    description: c.description, discount: c.discount, tone: c.tone, category: c.category,
    initial: c.initial, logoUrl: c.logoUrl, coupon: c as Coupon | undefined,
    oldPrice: "", newPrice: "",
  })) : deals.map(d => ({
    ...d, key: d.brand, fullTitle: d.title, label: "", category: "", description: "اكتشف تفاصيل العرض والاختيارات المتاحة لدى المتجر.",
    initial: stores.find(s => s.name === d.brand)?.initial || d.brand.charAt(0),
    logoUrl: undefined, coupon: undefined,
  }));
  const categories = Array.from(new Set(all.map(o => o.category).filter(Boolean)));
  const hasBothKinds = all.some(o => o.coupon?.code) && all.some(o => o.coupon && !o.coupon.code);
  const offers = all.filter(o => (category === "all" || o.category === category) && (kind === "all" || (kind === "code") === !!o.coupon?.code));
  const pick = (change: () => void) => { change(); setVisible(PAGE); };

  return <div className="top-offers">
    <div className="top-offers__intro"><Tag size={17} aria-hidden="true"/><span>{intro}</span><span className="top-offers__count" aria-live="polite">{loading ? "جارٍ التحميل…" : offerCount(offers.length)}</span></div>
    {!loading && !error && categories.length > 1 && <div className="top-offers__filters">
      <label className="filter-label"><span>التصنيف</span>
        <select value={category} onChange={e => pick(() => setCategory(e.target.value))}>
          <option value="all">كل التصنيفات</option>
          {categories.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      {hasBothKinds && <label className="filter-label"><span>النوع</span>
        <select value={kind} onChange={e => pick(() => setKind(e.target.value as typeof kind))}>
          <option value="all">الكل</option><option value="code">أكواد خصم</option><option value="offer">عروض بدون كود</option>
        </select>
      </label>}
    </div>}
    {loading ? <div className="top-offers__empty" role="status">نحمّل العروض المتاحة لك…</div>
      : error ? <div className="top-offers__empty" role="alert"><h2>تعذر تحميل العروض</h2><p>حاول مرة أخرى لعرض أحدث الكوبونات.</p><button className="button button--primary" onClick={reload}>إعادة المحاولة</button></div>
      : !all.length ? empty ?? <div className="top-offers__empty"><Tag size={32} aria-hidden="true"/><h2>ترقّب العروض القادمة</h2><p>ستجد هنا العروض والكوبونات عند توفرها.</p><Link className="button button--primary" href="/stores">تصفح المتاجر</Link></div>
      : !offers.length ? <div className="top-offers__empty"><h2>لا توجد عروض بهذا الاختيار</h2><button className="button button--outline" onClick={() => pick(() => { setCategory("all"); setKind("all"); })}>عرض كل العروض</button></div>
      : <>
        <div className="top-offers__list">
          {offers.slice(0, visible).map(offer => <article className={`top-offer top-offer--${offer.tone}`} key={offer.key}>
            <div className="top-offer__visual" aria-hidden="true">
              <StoreLogo initial={offer.initial} tone={offer.tone} logoUrl={offer.logoUrl}/>
            </div>
            <div className="top-offer__content">
              <div className="top-offer__meta"><span>{offer.brand}</span>{" "}<span className="top-offer__badge">{isLive ? (offer.coupon?.code ? (offer.label === "خصم" ? "كود خصم" : offer.label) : "عرض") : "عرض تجريبي"}</span></div>
              <h2>{offer.discount && <><span className="top-offer__discount"><span dir="auto">{offer.discount}</span>{offer.label && ` ${offer.label}`}</span>{" "}</>}<span className="top-offer__title">{offer.title}</span></h2>
              <p>{offer.description}</p>
              {offer.newPrice && <div className="top-offer__prices"><strong><RiyalAmount value={offer.newPrice}/></strong><del><RiyalAmount value={offer.oldPrice}/></del></div>}
              {offer.coupon?.code ? <CodePeekButton coupon={offer.coupon} onReveal={onReveal} className="top-offer__cta" label={`عرض الكوبون: ${offer.fullTitle} لدى ${offer.brand}`}/> : offer.coupon ? <button className="button button--primary top-offer__cta" onClick={() => onReveal(offer.coupon!)} aria-label={`اذهب للعرض: ${offer.fullTitle} لدى ${offer.brand}`}>اذهب للعرض</button> : <Link className="button button--primary top-offer__cta" href={storePath(offer.brand)}>تفاصيل العرض</Link>}
            </div>
          </article>)}
        </div>
        {offers.length > visible && <button type="button" className="button button--outline top-offers__more" onClick={() => setVisible(v => v + PAGE)}>عرض المزيد</button>}
      </>}
  </div>;
}
