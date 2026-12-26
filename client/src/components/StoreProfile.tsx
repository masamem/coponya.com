import { storePath, storeSlug } from "@/lib/storeSlug";
import { outboundPath } from "@/lib/outbound";
import { storeFaq } from "@/lib/storeSeo";
import { timeAgo } from "@/lib/couponTime";
import AffiliateDisclosure from "./AffiliateDisclosure";
import { StoreLogo } from "./StoreLogo";
import { Link } from "wouter";
import { ArrowUpLeft, Tag, BookOpen, BadgeCheck, Plus } from "lucide-react";
import type { Coupon, Store } from "@/lib/catalog";
import { RichText, renderInline, type CodeLinker } from "@/lib/richText";

/** "noon - نون" → "نون": the Arabic part of a bilingual store name, or the name itself. */
function storeArabicName(name: string) { const ar = name.split(" - ").map(p => p.trim()).find(p => /[\u0600-\u06FF]/.test(p)); return ar || name; }

const MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
/** "ديسمبر 2026" for the current month in Saudi time. */
export function currentMonthLabel(now = Date.now()) { const d = new Date(now + 3 * 3_600_000); return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; }

export function StoreOverview({store,couponCount,lastVerified}: {store: Store; couponCount: number; lastVerified?: string | null}) {
  const checked = timeAgo(lastVerified);
  return <header className="store-overview">
    <StoreLogo initial={store.initial} tone={store.tone} logoUrl={store.logoUrl} className="store-profile-logo"/>
    <div className="store-overview-copy"><span className="eyebrow">دليل متاجر كوبونيا</span><h1>{couponCount ? `أكواد خصم ${store.name} لشهر ${currentMonthLabel()}` : `دليل متجر ${store.name}`}</h1>
      <p className="store-overview-reviewed"><BadgeCheck size={16} aria-hidden="true"/> {!couponCount ? "الكوبونات قريباً: نضيفها هنا فور توفرها" : checked ? `يراجعها فريق كوبونيا · آخر تحقق ${checked}` : "راجع الشروط وتاريخ الانتهاء قبل الاستخدام"}</p>
      <p>{store.summary||`تصفح كوبونات ${store.name} واقرأ شروط العرض قبل استخدامه.`}</p>
      <div className="store-overview-actions">{couponCount > 0 && <a href="#store-coupons" className="button button--primary"><Tag size={18}/>{`الكوبونات المتاحة (${couponCount})`}</a>}{store.websiteUrl&&<a className="button button--outline" href={outboundPath(store.name)} target="_blank" rel="noopener noreferrer sponsored">زيارة المتجر<ArrowUpLeft size={18}/></a>}{store.about&&<a href="#store-about" className="text-link"><BookOpen size={17}/>عن المتجر</a>}</div>
      {store.websiteUrl && <AffiliateDisclosure/>}
    </div>
  </header>;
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
  const sections = [{id:"store-about",title:`تفاصيل حول ${storeArabicName(store.name)} السعودية`,text:store.about},{id:"store-products",title:"المنتجات والأقسام",text:store.products},{id:"store-shipping",title:"الشحن والتوصيل",text:store.shipping},{id:"store-payment",title:"طرق الدفع",text:store.payment},{id:"store-returns",title:"الاستبدال والاسترجاع",text:store.returnsPolicy}].filter(s=>s.text?.trim());
  const faq = storeFaq(store);
  // Without a coupon the code picture and the "how to use it" steps would promise something that isn't there.
  const hasCoupons = !coupons || coupons.length > 0;
  return <div className="store-guide-layout store-guide-layout--single">
    <article className="store-article" aria-label={`دليل ${store.name}`}>
      {hasCoupons && <section id="store-code-card"><h2>ما هو كود خصم {storeArabicName(store.name)} وكيف تستفيد منه؟</h2><figure className="store-code-card">{coupon && onReveal ? <a href={outboundPath(store.name, coupon.id)} rel="nofollow sponsored" onClick={e => { e.preventDefault(); onReveal(coupon); }} aria-label={`عرض كوبون ${storeArabicName(store.name)}`}><img src={`/store-image/${storeSlug(store.name)}`} alt={`كود خصم ${storeArabicName(store.name)}`} width={1200} height={630} loading="lazy" decoding="async"/></a> : <img src={`/store-image/${storeSlug(store.name)}`} alt={`كود خصم ${storeArabicName(store.name)}`} width={1200} height={630} loading="lazy" decoding="async"/>}<figcaption>كود خصم {storeArabicName(store.name)} على كوبونيا. اضغط "عرض الكوبون" بالأعلى لنسخ الكود وفتح المتجر.</figcaption></figure></section>}
      {sections.map(s=><section key={s.id} id={s.id}><h2>{s.title}</h2><RichText text={s.text!} linker={linker}/></section>)}
      {hasCoupons && <section id="store-how"><h2>كيف تستخدم كوبون {store.name}؟</h2><ol><li>اختر كوبوناً متاحاً واقرأ شروطه وتاريخ انتهائه.</li><li>انسخ الكود وانتقل إلى موقع المتجر.</li><li>أضف المنتجات المشمولة بالعرض إلى السلة.</li><li>أدخل الكود في خانة الخصم عند الدفع، وتأكد من تغير الإجمالي قبل إتمام الطلب.</li></ol><p className="store-guide-note">قبول الكود يعتمد على شروط المتجر والمنتجات والطلب. راجع سياسة المتجر الحالية قبل الشراء.</p></section>}
      {faq.length>0&&<section id="store-faq"><h2>الأسئلة الشائعة عن {store.name}</h2><div className="faq-list faq-accordion">{faq.map((f,i)=><details key={i}><summary><span>{f.question}</span><Plus size={18} aria-hidden="true"/></summary><p>{renderInline(f.answer, linker)}</p></details>)}</div></section>}
      {related.length>0&&<section id="store-similar"><h2>متاجر مشابهة</h2><div className="store-related">{related.map(s=><Link key={s.name} href={storePath(s.name)} className="store-related-card"><StoreLogo initial={s.initial} tone={s.tone} logoUrl={s.logoUrl}/><strong>{s.name}</strong><span>{s.count}</span></Link>)}</div></section>}
    </article>
  </div>;
}
