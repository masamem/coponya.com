import { storeShortName } from "@/lib/storeName";
import { couponKey } from "@/lib/couponValue";
import { storePath } from "@/lib/storeSlug";
import { Fragment, useEffect, useState } from "react";
import { Link } from "wouter";
import { articles, articleAuthor } from "@/lib/articles";
import { arabicDate, couponCount, resultCount } from "@/lib/arabicCount";
import { seasonalOrder } from "@/lib/articlePicks";
import { ArticleCategoryLinks, ArticleCoupons } from "./ArticleCoupons";
import { ArticleCover } from "./ArticleCover";
import { StoreLogo } from "./StoreLogo";
import { applyPageMetadata } from "@/lib/pageMetadata";
import { useCatalog } from "@/contexts/CatalogContext";
import { searchItems, type Coupon } from "@/lib/catalog";
import { CouponCard } from "./CouponCard";
import { RichText, renderInline } from "@/lib/richText";

function ArticleByline({ date }: { date: string }) {
  return <p className="article-byline">{`${articleAuthor} · `}<time dateTime={date}>{arabicDate(date)}</time></p>;
}

/** The coupons sit after this many sections of a guide. */
const COUPONS_AFTER = 2;

/** `compact` makes the cards short rows on phones. */
export function ArticleCards({ items = seasonalOrder(articles), limit, heading: Heading = "h2", compact = false }: { items?: typeof articles; limit?: number; heading?: "h2" | "h3"; compact?: boolean }) {
  return <div className={`article-grid${compact ? " article-grid--compact" : ""}`}>{items.slice(0,limit).map(a => <article className="article-card" key={a.slug}>
    <Link href={`/blog/${a.slug}`} className="article-card__cover" tabIndex={-1} aria-hidden="true"><ArticleCover category={a.category}/></Link>
    <span className="eyebrow">{a.category} · دليل كوبونيا</span><Heading><Link href={`/blog/${a.slug}`}>{a.title}</Link></Heading>
    <ArticleByline date={a.published}/>
    <p className="article-card__more">{a.description}</p><Link className="text-link article-card__more" href={`/blog/${a.slug}`}>اقرأ الدليل</Link>
  </article>)}</div>;
}

/** The blog's list with a button for each topic. */
function BlogList() {
  const [topic, setTopic] = useState("");
  const ordered = seasonalOrder(articles);
  const topics = Array.from(new Set(ordered.map(a => a.category)));
  return <>
    <div className="blog-topics" role="group" aria-label="تصفية المقالات حسب الموضوع">
      {["", ...topics].map(name => <button key={name} type="button" aria-pressed={topic === name} onClick={() => setTopic(name)}>{name || "الكل"}</button>)}
    </div>
    <ArticleCards items={topic ? ordered.filter(a => a.category === topic) : ordered} compact/>
  </>;
}

export default function Discovery({ location, favorites, onFavorite, onReveal }: {
  location: string; favorites: string[]; onFavorite: (code: string) => void; onReveal: (coupon: Coupon) => void;
}) {
  const { stores, coupons, categories } = useCatalog();
  const [query, setQuery] = useState("");
  useEffect(() => { setQuery(new URLSearchParams(window.location.search).get("q") || ""); }, [location]);
  const article = articles.find(a => location === `/blog/${a.slug}`);
  const search = location === "/search";
  const title = search ? "ابحث في كوبونيا" : article?.title || (location === "/blog" ? "المدونة" : "الصفحة غير موجودة");
  const description = search ? "اعثر على متجر أو كوبون أو تصنيف أو دليل في مكان واحد." : article?.description || "أدلة أصلية تساعدك على فهم الكوبونات ومقارنة العروض.";
  useEffect(() => {
    applyPageMetadata(`${title} — كوبونيا`, description, location, {
      noindex: search || (location !== "/blog" && !article),
      structuredData: article ? { "@context": "https://schema.org", "@type": "Article", headline: article.title,
        description: article.description, inLanguage: "ar", datePublished: article.published, author: { "@type": "Organization", name: "كوبونيا" },
        mainEntityOfPage: `https://coponya.com/blog/${article.slug}` } : undefined,
    });
  }, [title, description, location, article, search]);
  const foundStores = query.trim() ? searchItems(stores, query, s => s.name) : [];
  const foundCoupons = query.trim() ? searchItems(coupons, query, c => c.store, c => `${c.title} ${c.code} ${c.category}`) : [];
  const foundCategories = query.trim() ? searchItems(categories.filter(c => coupons.some(x => x.category === c[0])), query, c => c[0]) : [];
  const foundArticles = searchItems(articles, query, a => a.title, a => `${a.description} ${a.category}`);
  const couponsOf = (name: string) => coupons.filter(c => c.store === name).length;
  const count = foundStores.length + foundCoupons.length + foundCategories.length + (query.trim() ? foundArticles.length : 0);
  return <section className="catalog-page container">
    {/* The blog and its guides carry the same boxed green band as /deals (owner's requests, 2026-12-31 and 2027-01-02). */}
    {article || location === "/blog" ? <header className="directory-hero directory-hero--boxed">
      <nav className="breadcrumbs" aria-label="مسار التصفح"><Link href="/">الرئيسية</Link><span>/</span>{article && <><Link href="/blog">المدونة</Link><span>/</span></>}<span aria-current="page">{title}</span></nav>
      <h1>{title}</h1>
    </header> : <div className="discovery-heading">
      <nav className="breadcrumbs" aria-label="مسار التصفح"><Link href="/">الرئيسية</Link><span>/</span><span aria-current="page">{title}</span></nav>
      <div className="page-heading"><span className="eyebrow">كوبونيا · اختيارات أوضح</span><h1>{title}</h1><p>{description}</p></div>
    </div>}
    {search ? <>
      <form role="search" onSubmit={e => { e.preventDefault(); window.history.replaceState(null, "", `/search${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`); }}>
        <label className="catalog-search"><input id="discovery-search" type="search" aria-label="البحث الشامل" placeholder="اسم متجر، كود، تصنيف أو دليل" value={query} onChange={e => setQuery(e.target.value)} maxLength={120}/><button className="button button--primary">بحث</button></label>
      </form>
      <p className="results-count" role="status">{query.trim() ? resultCount(count) : "اكتب كلمة للبحث في جميع الأقسام"}</p>
      {foundStores.length + foundCategories.length > 0 && <div className="discovery-columns">
      {foundStores.length > 0 && <section><h2>المتاجر</h2><div className="discovery-links">{foundStores.map(s => <Link key={s.name} href={storePath(s.name)}><StoreLogo initial={s.initial} tone={s.tone} logoUrl={s.logoUrl}/><strong>{storeShortName(s.name)}</strong>{" "}<small>{couponsOf(s.name) ? couponCount(couponsOf(s.name)) : "قريباً"}</small></Link>)}</div></section>}
      {foundCategories.length > 0 && <section><h2>التصنيفات</h2><div className="discovery-links">{foundCategories.map(c => <Link key={c[0]} href={`/categories/${encodeURIComponent(c[0])}`}><strong>{c[0]}</strong></Link>)}</div></section>}
      </div>}
      {foundCoupons.length > 0 && <><h2>الكوبونات</h2><div className="coupon-grid">{foundCoupons.map(c => <CouponCard key={couponKey(c)} coupon={c} favorite={favorites.includes(couponKey(c))} onFavorite={() => onFavorite(couponKey(c))} onReveal={onReveal}/>)}</div></>}
      {query.trim() && foundArticles.length > 0 && <><h2>الأدلة</h2><ArticleCards items={foundArticles} heading="h3"/></>}
      {query.trim() && count === 0 && <div className="catalog-empty"><h2>لا توجد نتائج مطابقة</h2><p>جرّب اسم المتجر أو كلمة أقصر.</p><button className="button button--outline" onClick={() => { setQuery(""); window.history.replaceState(null, "", "/search"); }}>مسح البحث</button></div>}
    </> : article ? <>
      <div className="editorial-body"><article className="guide-article">
        <ArticleByline date={article.published}/>
        <p className="article-lead">{article.intro ? renderInline(article.intro) : `${description} هنا نجمع الخطوات التي تساعدك على اختيار العرض المناسب، ومراجعة التفاصيل قبل إتمام طلبك.`}</p>
        <ArticleCover category={article.category} large/>
        <details className="article-contents"><summary>محتويات المقال</summary><nav aria-label="محتويات المقال">{article.sections.map(([heading], i) => <a key={heading} href={`#section-${i}`}>{heading}</a>)}</nav></details>
        {article.sections.map(([heading, body], i) => <Fragment key={heading}>
          <section id={`section-${i}`}><h2>{heading}</h2><RichText text={body}/></section>
          {i === COUPONS_AFTER - 1 && <ArticleCoupons slug={article.slug} onReveal={onReveal}/>}
        </Fragment>)}
        <ArticleCategoryLinks slug={article.slug}/>
        <div className="article-next-step"><div><h2>اختر كوبونك التالي</h2><p>اقرأ شروط الكوبون وتأكد من ظهور الخصم لدى المتجر قبل الدفع.</p></div><Link className="button button--primary" href="/coupons">تصفح الكوبونات</Link></div>
      </article><div className="article-related"><h2>مقالات ذات صلة</h2><ArticleCards compact items={seasonalOrder(articles).filter(a => a.slug !== article.slug).sort((a,b) => Number(b.category === article.category) - Number(a.category === article.category)).slice(0,3)} heading="h3"/></div></div>
    </> : location === "/blog" ? <BlogList/> : <Link href="/blog" className="button button--primary">تصفح الأدلة</Link>}
  </section>;
}
