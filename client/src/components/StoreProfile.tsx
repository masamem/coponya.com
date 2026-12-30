import { storeShortName, titleYear } from "@/lib/storeName";
import { storePath, storeSlug } from "@/lib/storeSlug";
import { outboundPath } from "@/lib/outbound";
import { storeFaq } from "@/lib/storeSeo";
import { timeAgo } from "@/lib/couponTime";
import { discountRank } from "@/lib/couponValue";
import { StoreLogo } from "./StoreLogo";
import type { ReactNode } from "react";
import { Link } from "wouter";
import { BadgeCheck, Clock3, Plus } from "lucide-react";
import type { Coupon, Store } from "@/lib/catalog";
import { RichText, hasSteps, renderInline, type CodeLinker } from "@/lib/richText";

/** The store page's heading: "كود خصم أريج 2027 - الهدايا", with the title year (see titleYear) and
 * the category of its best coupon. The figure is on the coupon card. */
export function storeHeading(store: Pick<Store, "name">, best?: Pick<Coupon, "code" | "category">, now = Date.now()): string {
  const name = storeShortName(store.name);
  if (!best) return `دليل متجر ${name}`;
  return `${best.code ? "كود خصم" : "عروض"} ${name} ${titleYear(now)}${best.category ? ` - ${best.category}` : ""}`;
}

export function StoreOverview({store,couponCount,coupons,lastVerified,children}: {store: Store; couponCount: number; coupons?: Coupon[]; lastVerified?: string | null; children?: ReactNode}) {
  const checked = timeAgo(lastVerified);
  const clicked = timeAgo((coupons || []).map(c => c.lastClickAt || "").sort().pop());
  const best = (coupons || []).reduce<Coupon | undefined>((top, c) => !top || discountRank(c.discount) > discountRank(top.discount) ? c : top, undefined);
  // The category is its own element so that phones can give it a smaller second line.
  const category = best?.category || "";
  const title = storeHeading(store, best && { code: best.code, category: "" });
  return <header className="store-overview">
    <StoreLogo initial={store.initial} tone={store.tone} logoUrl={store.logoUrl} className="store-profile-logo"/>
    <div className="store-overview-copy"><h1>{title}{category && <span className="store-overview-category"><span className="store-overview-dash"> - </span>{category}</span>}</h1>
      <p className="store-overview-reviewed"><span><BadgeCheck size={16} aria-hidden="true"/> {!couponCount ? "الكوبونات قريباً: نضيفها هنا فور توفرها" : checked ? `تم التحقق ${checked}` : "راجع الشروط وتاريخ الانتهاء قبل الاستخدام"}</span>{clicked && <>{" "}<span className="store-overview-clicked"><Clock3 size={16} aria-hidden="true"/> {`آخر نقرة ${clicked}`}</span></>}</p>
    </div>
    {children}
  </header>;
}

export type StoreTab = "all" | "codes" | "offers";
/** The three joined boxes in the store band: all, coupons with a code, and offers without one. */
export function StoreTabs({codes,offers,selected,onSelect}: {codes: number; offers: number; selected: StoreTab; onSelect: (tab: StoreTab) => void}) {
  const tabs: [StoreTab, string, number][] = [["all", "الكل", codes + offers], ["codes", "كوبونات", codes], ["offers", "عروض", offers]];
  return <div className="store-tabs" role="group" aria-label="تصفية الكوبونات والعروض">
    {tabs.map(([id, label, count]) => <button key={id} type="button" aria-pressed={selected === id} disabled={!count} onClick={() => onSelect(id)}>{`${label} (${count})`}</button>)}
  </div>;
}
/** Links every coupon code written in the store text: a click opens that coupon's window and
 * the tracked store link, exactly like the "عرض الكوبون" button. */
function codeLinker(store: Store, coupons: Coupon[] | undefined, onReveal: ((coupon: Coupon) => void) | undefined): CodeLinker | undefined {
  const withCode = (coupons || []).filter(c => c.code);
  if (!onReveal || !withCode.length) return undefined;
  return { codes: withCode.map(c => c.code), render: (code, key) => {
    const coupon = withCode.find(c => c.code.toLowerCase() === code.toLowerCase())!;
    return <a key={key} href={outboundPath(store.name, coupon.id)} rel="nofollow sponsored" className="cpn__code store-code-link" onClick={e => { e.preventDefault(); onReveal(coupon); }}><bdi dir="ltr">{coupon.code}</bdi></a>;
  } };
}
export function StoreArticle({store,related,coupon,coupons,onReveal}: {store: Store; related: Store[]; coupon?: Coupon; coupons?: Coupon[]; onReveal?: (coupon: Coupon) => void}) {
  const linker = codeLinker(store, coupons, onReveal);
  const faq = storeFaq(store);
  // Without a coupon the code picture and the "how to use it" steps would promise something that isn't there.
  const hasCoupons = !coupons || coupons.length > 0;
  const name = storeShortName(store.name);
  const sections = [{id:"store-about",title:hasCoupons ? `ما هو كود خصم ${name} وكيف تستفيد منه؟` : `تفاصيل حول ${name} السعودية`,text:store.about},{id:"store-products",title:"المنتجات والأقسام",text:store.products},{id:"store-shipping",title:"الشحن والتوصيل",text:store.shipping},{id:"store-payment",title:"طرق الدفع",text:store.payment},{id:"store-returns",title:"الاستبدال والاسترجاع",text:store.returnsPolicy}].filter(s=>s.text?.trim());
  // The ticket follows the steps in the store's own text, or the general steps when it has none.
  const ticket = hasCoupons ? <figure id="store-code-card" className="store-code-card">{coupon && onReveal ? <a href={outboundPath(store.name, coupon.id)} rel="nofollow sponsored" onClick={e => { e.preventDefault(); onReveal(coupon); }} aria-label={`عرض كوبون ${name}`}><img src={`/store-image/${storeSlug(store.name)}`} alt={`كود خصم ${name}`} width={1200} height={630} loading="lazy" decoding="async"/></a> : <img src={`/store-image/${storeSlug(store.name)}`} alt={`كود خصم ${name}`} width={1200} height={630} loading="lazy" decoding="async"/>}<figcaption>كود خصم {name} على كوبونيا. اضغط "عرض الكوبون" بالأعلى لنسخ الكود وفتح المتجر.</figcaption></figure> : null;
  const ticketInAbout = hasSteps(store.about);
  return <div className="store-guide-layout store-guide-layout--single">
    <article className="store-article" aria-label={`دليل ${storeShortName(store.name)}`}>
      {sections.map(s=><section key={s.id} id={s.id}><h2>{s.title}</h2><RichText text={s.text!} linker={linker} afterSteps={s.id === "store-about" ? ticket : undefined}/></section>)}
      {hasCoupons && <section id="store-how"><h2>كيف تستخدم كوبون {storeShortName(store.name)}؟</h2><ol><li>اختر كوبوناً متاحاً واقرأ شروطه وتاريخ انتهائه.</li><li>انسخ الكود وانتقل إلى موقع المتجر.</li><li>أضف المنتجات المشمولة بالعرض إلى السلة.</li><li>أدخل الكود في خانة الخصم عند الدفع، وتأكد من تغير الإجمالي قبل إتمام الطلب.</li></ol>{!ticketInAbout && ticket}<p className="store-guide-note">قبول الكود يعتمد على شروط المتجر والمنتجات والطلب. راجع سياسة المتجر الحالية قبل الشراء.</p></section>}
      {faq.length>0&&<section id="store-faq"><h2>الأسئلة الشائعة عن {storeShortName(store.name)}</h2><div className="faq-list faq-accordion">{faq.map((f,i)=><details key={i}><summary><span>{f.question}</span><Plus size={18} aria-hidden="true"/></summary><p>{renderInline(f.answer, linker)}</p></details>)}</div></section>}
      {related.length>0&&<section id="store-similar"><h2>متاجر مشابهة</h2><div className="store-related">{related.map(s=><Link key={s.name} href={storePath(s.name)} className="store-related-card"><StoreLogo initial={s.initial} tone={s.tone} logoUrl={s.logoUrl}/><strong>{storeShortName(s.name)}</strong><span>{s.count}</span></Link>)}</div></section>}
    </article>
  </div>;
}
