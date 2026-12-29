import { storeShortName } from "@/lib/storeName";
import { couponKey, discountRank } from "@/lib/couponValue";
import { findStoreBySegment, storePath } from "@/lib/storeSlug";
import { OPEN_COOKIE_SETTINGS } from "@/components/CookieConsent";
import ContactForm from "@/components/ContactForm";
import { legalPages, legalTextParts, legalUpdated, type LegalPage } from "@/lib/legal";
import { navigate } from "wouter/use-browser-location";
import { applyPageMetadata } from "@/lib/pageMetadata";
import { storeMetadata, storeStructuredData } from "@/lib/storeSeo";
import { StoreLogo } from "@/components/StoreLogo";
import TopOffers from "@/components/TopOffers";
import RamadanPage from "@/components/RamadanPage";
import { RAMADAN_PATH } from "@/lib/season";
/* سوق الضوء: searchable store pages and readable Arabic metadata. */
import { useEffect, useState } from "react";
import { pages } from "@/lib/pageInfo";
import { Link } from "wouter";
import { isRecent } from "@/lib/couponTime";
import { arabicDate, couponCount, newOfferCount, offerCount } from "@/lib/arabicCount";
import { canonicalPath } from "@/lib/routeMetadata";
import { Search, Heart, SlidersHorizontal, Tag, BadgeCheck, CalendarCheck, Target, Database, Cookie, ExternalLink, RefreshCw, Clock3, Mail, type LucideIcon } from "lucide-react";
import { useCatalog } from "@/contexts/CatalogContext";
import {
  type Coupon,
  matchesSearch,
  searchItems,
  readSaved,
  saveLocal,
} from "@/lib/catalog";
import { CouponCard } from "@/components/CouponCard";
import { StoreOverview, StoreArticle } from "@/components/StoreProfile";
import { bestCoupon as pictureCoupon } from "@/lib/storeImage";
import { DirectorySidebar } from "@/components/DirectorySidebar";
import { CategoryDirectory } from "@/components/CategoryDirectory";
import { StoreFilterPanel, StoreInfoPanel } from "@/components/StoreSidebar";
import SubmitCoupon from "@/components/SubmitCoupon";

const faqs = [
  [
    "كيف أنسخ الكود؟",
    "اضغط على عرض الكود ثم نسخ الكود. إذا منع المتصفح النسخ، حدد النص وانسخه يدوياً.",
  ],
  [
    "هل هذه الأكواد حقيقية؟",
    "الأكواد والمتاجر الحالية أمثلة توضيحية لتجربة الموقع. لا توجد عروض فعلية مؤكدة في هذه النسخة.",
  ],
  [
    "أين تحفظ المفضلة؟",
    "تحفظ محلياً في هذا المتصفح. لا تنتقل إلى جهاز آخر، وقد تختفي عند حذف بيانات الموقع.",
  ],
  [
    "لماذا لا أجد كوبوناً في تصنيف ما؟",
    "يعرض الموقع الكوبونات المتاحة فقط. بعض التصنيفات لا تحتوي على أمثلة حالياً.",
  ],
  [
    "هل أحتاج إلى إنشاء حساب؟",
    "لا. التصفح والبحث والحفظ متاحة مباشرة. صفحة حسابي تحفظ الاسم محلياً ولا تنشئ حساباً على خادم.",
  ],
];

/** Pages shown with the brand banner, white panel and section icons. */
const styledLegalIcons: Record<string, Record<string, LucideIcon>> = {
  "/about": { "كوبونيا": Tag, "ما تقدّمه كوبونيا": BadgeCheck, "أهدافنا": Target },
  "/privacy": {
    "المعلومات التي نجمعها": Database, "كيف نستخدم بياناتك ومدة حفظها": Clock3, "ملفات تعريف الارتباط (Cookies)": Cookie,
    "روابط المتاجر الخارجية": ExternalLink, "تحديثات السياسة": RefreshCw, "تواصل معنا": Mail,
  },
};

function LegalText({ text }: { text: string }) {
  return <>{legalTextParts(text).map((p, i) => typeof p === "string" ? p
    : p.href === "#cookie-settings"
      ? <button key={i} type="button" className="legal-link legal-link--button" onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))}>{p.label}</button>
      : <Link key={i} href={p.href} className="legal-link">{p.label}</Link>)}</>;
}

function LegalContent({ page, icons, showTitle, showUpdated = true }: { page: LegalPage; icons?: Record<string, LucideIcon>; showTitle?: boolean; showUpdated?: boolean }) {
  return (
    <div className={`content-panel legal-content${icons ? " legal-content--about" : ""}`}>
      {showTitle && <h1 className="legal-title">{page.title}</h1>}
      {showUpdated && <p className="legal-updated">آخر تحديث: {arabicDate(page.updated || legalUpdated)}</p>}
      {page.sections.map(([heading, blocks]) => (
        <section key={heading}>
          {heading && (() => { const Icon = icons?.[heading]; return Icon
            ? <h2 className="legal-heading--icon"><span className="legal-heading__icon" aria-hidden="true"><Icon size={18} /></span>{heading}</h2>
            : <h2>{heading}</h2>; })()}
          {blocks.map((block, i) => Array.isArray(block)
            ? <ul key={i}>{block.map(item => <li key={item}><LegalText text={item} /></li>)}</ul>
            : <p key={i}><LegalText text={block} /></p>)}
        </section>
      ))}
    </div>
  );
}

function SupportForm({ report }: { report: boolean }) {
  const [ready, setReady] = useState("");
  const [copied, setCopied] = useState(false);
  return (
    <div className="content-panel">
      <p>
        لم يتم ربط قناة إرسال في هذه النسخة. هذا النموذج يجهز نص الرسالة فقط ولا
        يرسل بياناتك.
      </p>
      <form
        className="support-form"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setCopied(false);
          setReady(
            `${report ? "بلاغ عن كوبون" : "رسالة إلى كوبونيا"}\nالاسم: ${form.get("name")}\nالبريد: ${form.get("email")}\n${report ? `الكود: ${form.get("code")}\n` : ""}الرسالة: ${form.get("message")}`,
          );
        }}
      >
        <label>
          الاسم
          <input name="name" required maxLength={100} autoComplete="name" />
        </label>
        <label>
          البريد الإلكتروني
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            dir="ltr"
          />
        </label>
        {report && (
          <label>
            كود الخصم
            <input
              name="code"
              required
              dir="ltr"
              maxLength={80}
              defaultValue={
                typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("code") || ""
              }
            />
          </label>
        )}
        <label>
          {" "}
          {report ? "ما المشكلة؟" : "رسالتك"}
          <textarea
            name="message"
            required
            minLength={10}
            maxLength={3000}
            rows={5}
          />
        </label>
        <button className="button button--primary">
          تجهيز الرسالة
        </button>
      </form>
      {ready && (
        <div className="prepared-message" role="status">
          <h2>الرسالة جاهزة — لم تُرسل بعد</h2>
          <textarea
            aria-label="الرسالة الجاهزة"
            readOnly
            value={ready}
            rows={7}
          />
          <button
            className="button button--outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(ready);
                setCopied(true);
              } catch {
                setCopied(false);
              }
            }}
          >
            {copied ? "تم النسخ" : "نسخ الرسالة"}
          </button>
          <p>يمكنك أيضاً تحديد النص ونسخه يدوياً.</p>
        </div>
      )}
    </div>
  );
}

function Profile() {
  const [name, setName] = useState(() => {
    const saved = readSaved<unknown>("sahm-name", "");
    return typeof saved === "string" ? saved : "";
  });
  const [notice, setNotice] = useState("");
  return (
    <div className="content-panel">
      <h2>أهلاً {name || "بك"} 👋</h2>
      <p>
        يمكنك استخدام المفضلة بدون تسجيل. الاسم محفوظ محلياً فقط، ولا توجد
        مزامنة أو خدمة تسجيل دخول.
      </p>
      <form
        className="support-form"
        onSubmit={(e) => {
          e.preventDefault();
          setNotice(
            saveLocal("sahm-name", name.trim())
              ? "تم حفظ الاسم على هذا الجهاز."
              : "تعذر الحفظ. تحقق من إعدادات المتصفح.",
          );
        }}
      >
        <label>
          اسمك
          <input
            value={name}
            maxLength={80}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button className="button button--primary">حفظ الاسم</button>
      </form>
      <p role="status">{notice}</p>
      <Link className="button button--outline" href="/favorites">
        تصفح المفضلة <Heart size={16} />
      </Link>
    </div>
  );
}

export default function CatalogPage({
  location,
  favorites,
  onFavorite,
  onReveal,
}: {
  location: string;
  favorites: string[];
  onFavorite: (code: string) => void;
  onReveal: (coupon: Coupon) => void;
}) {
  const { coupons, stores, categories, isLive, loading } = useCatalog();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [storeCats, setStoreCats] = useState<string[]>([]);
  useEffect(() => {
    setQuery("");
    setCategory("all");
    setSort("default");
  }, [location]);
  let detail = "";
  try {
    detail = decodeURIComponent(location.split("/")[2] || "");
  } catch {
    /* handled as missing page */
  }
  const storeMatch = location.startsWith("/stores/")
    ? findStoreBySegment(stores, detail)
    : { store: undefined, legacy: false };
  const store = storeMatch.store;
  useEffect(() => {
    // Old links used the full encoded store name; move them to the short URL.
    if (store && storeMatch.legacy) navigate(storePath(store.name), { replace: true });
  }, [store, storeMatch.legacy]);
  const categoryDetail = location.startsWith("/categories/")
    ? categories.find((c) => c[0] === detail)
    : undefined;
  const livePages: Record<string, [string,string]> = {
    "/deals": ["عروض تستحقّ المشاهدة", "اكتشف العروض والكوبونات، وتعرّف على التفاصيل قبل التسوق."],
  };
  const emptyCategory = !!categoryDetail && !loading && !coupons.some((c) => c.category === categoryDetail[0]);
  const info = store
    ? [storeShortName(store.name), isLive ? "الكوبونات المتاحة لهذا المتجر وشروط استخدامها." : "الكوبونات والعروض المتاحة لهذا المتجر التجريبي."]
    : categoryDetail
      ? [categoryDetail[0], emptyCategory ? "قريباً: نضيف كوبونات هذا التصنيف هنا فور توفرها." : "تصفح الكوبونات المتاحة في هذا التصنيف."]
      : (loading && location.startsWith("/stores/") ? ["جارٍ تحميل المتجر", "نحمّل معلومات المتجر وكوبوناته…"] : (isLive && livePages[location]) || pages[location]);
  useEffect(() => {
    const metadata = store ? storeMetadata(store) : {
      title: `${info?.[0] || "الصفحة غير موجودة"} — Coponya · كوبونيا`,
      description: `${info?.[0] || "كوبونيا"}: ${info?.[1] || "تصفح المتاجر والكوبونات والعروض."}`,
    };
    applyPageMetadata(metadata.title, metadata.description, location, {
      canonical: canonicalPath(location),
      noindex: !info || emptyCategory || ["/favorites", "/account", "/report"].includes(location) || !!store && !isLive,
      structuredData: store && isLive ? storeStructuredData(store, window.location.origin) : undefined,
    });
  }, [location, isLive, store, info?.[0], info?.[1], emptyCategory]);
  const isDirectory = location === "/coupons" || location === "/categories";
  // Pages under the main menu share the green header band.
  const bandTitle = isDirectory ? "أقسام التصنيفات" : location === "/stores" || location === "/deals" || location === RAMADAN_PATH ? info?.[0] : undefined;
  const isCoupons =
    location === "/favorites" ||
    !!store ||
    !!categoryDetail;
  // The toolbar's category list starts on the page's own category; picking another one opens its page.
  const pageCategory = categoryDetail?.[0];
  const hasFilters = !!query.trim() || category !== "all" || storeCats.length > 0;
  const filtered = coupons
    .filter(
      (c) =>
        (location !== "/favorites" || favorites.includes(couponKey(c))) &&
        (!store || c.store === store.name) &&
        (!categoryDetail || c.category === categoryDetail[0]) &&
        (category === "all" || c.category === category) &&
        (!store || !storeCats.length || storeCats.includes(c.category)) &&
        matchesSearch(`${c.store} ${c.title} ${c.code}`, query),
    )
    .sort((a, b) =>
      sort === "discount" ? discountRank(b.discount) - discountRank(a.discount) : 0,
    );
  const addedThisWeek = filtered.filter((c) => isRecent(c.createdAt, 7)).length;
  const storeCoupons = store ? coupons.filter((c) => c.store === store.name) : [];
  const bestCoupon = store
    ? storeCoupons.reduce<typeof storeCoupons[number] | undefined>((best, c) => !best || discountRank(c.discount) > discountRank(best.discount) ? c : best, undefined)
    : undefined;
  const bestKey = bestCoupon && discountRank(bestCoupon.discount) > 0 ? couponKey(bestCoupon) : "";
  const shown = bestKey ? [...filtered.filter((c) => couponKey(c) === bestKey), ...filtered.filter((c) => couponKey(c) !== bestKey)] : filtered;
  const lastVerified = storeCoupons.map((c) => c.verifiedAt || "").filter(Boolean).sort().pop() || null;
  const storeCategories = new Set(storeCoupons.map((c) => c.category));
  const similarStores = store
    ? stores
        .filter((s) => s.name !== store.name)
        .map((s) => ({ s, overlap: coupons.filter((c) => c.store === s.name && storeCategories.has(c.category)).length }))
        .filter(({ overlap }) => overlap > 0)
        .sort((a, b) => b.overlap - a.overlap || Number(!!b.s.logoUrl) - Number(!!a.s.logoUrl))
        .slice(0, 6)
        .map(({ s }) => s)
    : [];
  const couponsOf = (name: string) => coupons.filter((c) => c.store === name).length;
  const storeCodes = storeCoupons.filter((c) => !!c.code).length;
  const popularStores = store
    ? stores
        .filter((s) => s.name !== store.name)
        .map((s) => ({ s, n: coupons.filter((c) => c.store === s.name).length }))
        .filter(({ n }) => n > 0)
        .sort((a, b) => b.n - a.n)
        .slice(0, 5)
        .map(({ s }) => s)
    : [];
  return (
    <section className={`catalog-page container${store ? " catalog-page--store" : ""}`}>
      {bandTitle ? <header className={`directory-hero${isDirectory ? " directory-hero--boxed" : ""}${location === RAMADAN_PATH ? " directory-hero--ramadan" : ""}`}>
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <span>{bandTitle}</span>
        </nav>
        <h1>{bandTitle}</h1>
        {location === RAMADAN_PATH && <p>{info?.[1]}</p>}
      </header> : <nav className="breadcrumbs" aria-label="مسار التصفح">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        {store&&<><Link href="/stores">المتاجر</Link><span>/</span></>}
        <span>{info?.[0] || "الصفحة غير موجودة"}</span>
      </nav>}
      {styledLegalIcons[location] || location === "/submit-coupon" || location === "/contact" ? <div className="about-hero">
        <div className="about-hero__brand">
          <Link href="/" className="about-hero__logo-link" aria-label="كوبونيا، الرئيسية"><img className="about-hero__logo" src="/brand/coponya-logo.svg?v=20261030-colors" alt="كوبونيا Coponya" width="1356" height="535" /></Link>
          <Link href="/" className="about-hero__url">www.coponya.com</Link>
        </div>
        
        
      </div> : bandTitle ? null : store ? <StoreOverview store={store} couponCount={storeCoupons.length} coupons={storeCoupons} lastVerified={lastVerified}/> : <div className="page-heading">
        {location !== "/about" && <span className="eyebrow">كوبونيا · أوفر لك، أسرع لك</span>}
        <h1>{info?.[0] || "الصفحة غير موجودة"}</h1>
        {location !== "/about" && <p>
          {info?.[1] || "ربما تغير الرابط. عد إلى الرئيسية أو تصفح الكوبونات."}
        </p>}
      </div>}
      {!info && (
        <Link href="/" className="button button--primary">
          العودة للرئيسية
        </Link>
      )}
      <div className={store ? "store-layout" : "catalog-body"}>
      {store && storeCoupons.length >= 4 && <StoreFilterPanel query={query} onQuery={setQuery} categories={storeCategories.size > 1 ? [...storeCategories] : []} selected={storeCats} onToggle={(name) => setStoreCats((cur) => cur.includes(name) ? cur.filter((n) => n !== name) : [...cur, name])} />}
      <div className={store ? "store-layout__main" : "catalog-body"}>
      {isCoupons && (
        <>
          {store&&<h2 id="store-coupons" className="store-section-title">كوبونات {storeShortName(store.name)}</h2>}
          {!store && !emptyCategory && <div className="catalog-toolbar">
            <label className="catalog-search">
              <Search size={20} />
              <input
                id="catalog-search"
                aria-label="ابحث عن كوبون"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="اسم المتجر أو كود الخصم"
              />
            </label>
            <label className="filter-label">
              <span><SlidersHorizontal size={17} aria-hidden="true" /> التصنيف</span>
              <select
                value={pageCategory || category}
                onChange={(e) => {
                  if (!pageCategory) setCategory(e.target.value);
                  else navigate(e.target.value === "all" ? "/coupons" : `/categories/${encodeURIComponent(e.target.value)}`);
                }}
              >
                <option value="all">كل التصنيفات</option>
                {categories.filter((c) => c[0] === pageCategory || coupons.some((coupon) => coupon.category === c[0])).map((c) => (
                  <option key={c[0]}>{c[0]}</option>
                ))}
              </select>
            </label>
            <label className="filter-label">
              <span>الترتيب</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="default">الأحدث</option>
                <option value="discount">الأعلى خصماً</option>
              </select>
            </label>
          </div>}
          <p className="results-count results-summary" aria-live="polite" hidden={!filtered.length}>
            <span><BadgeCheck size={16} aria-hidden="true" /> {offerCount(filtered.length)}</span>
            {addedThisWeek > 0 && <span><CalendarCheck size={16} aria-hidden="true" /> {`${newOfferCount(addedThisWeek)} هذا الأسبوع`}</span>}
          </p>
          <div className="coupon-grid">
            {shown.map((c) => (
              <CouponCard
                key={couponKey(c)}
                coupon={c}
                best={couponKey(c) === bestKey}
                favorite={favorites.includes(couponKey(c))}
                onFavorite={() => onFavorite(couponKey(c))}
                onReveal={onReveal}
              />
            ))}
          </div>
          {!filtered.length && (
            <div className="catalog-empty">
              <Search size={32} />
              <h2>
                {location === "/favorites" && !favorites.length
                  ? "لم تحفظ أي كوبون بعد"
                  : hasFilters ? "لا توجد كوبونات مطابقة" : store || emptyCategory ? "الكوبونات قريباً" : "لا توجد كوبونات متاحة"}
              </h2>
              <p>
                {location === "/favorites" && !favorites.length
                  ? "اضغط على القلب بجانب الكوبون لإضافته هنا."
                  : hasFilters ? "جرّب كلمة أخرى أو تصنيفاً مختلفاً." : store ? "لا يوجد كود لهذا المتجر الآن. اقرأ دليل المتجر أدناه أو تصفح كوبونات المتاجر الأخرى." : "لا يوجد كوبون متاح هنا الآن. تصفح التصنيفات الأخرى."}
              </p>
              {hasFilters && <button
                className="button button--outline"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setStoreCats([]);
                }}
              >
                مسح البحث والفلاتر
              </button>}
              <Link className="text-link" href="/coupons">
                تصفح كل الكوبونات
              </Link>
            </div>
          )}
        </>
      )}
      {store&&<StoreArticle store={store} related={similarStores} coupon={pictureCoupon(storeCoupons)} coupons={storeCoupons} onReveal={onReveal}/>}
      </div>
      {store && <StoreInfoPanel store={store} codes={storeCodes} offers={storeCoupons.length - storeCodes} similar={similarStores.slice(0, 5)} popular={popularStores} coupons={storeCoupons} onReveal={onReveal} />}
      </div>
      {location === "/stores" && (
        <div className="category-directory">
          <DirectorySidebar page="stores" total={stores.length} coupons={coupons.length} />
          <div className="category-directory__main">
          <label className="catalog-search">
            <Search size={20} />
            <input
              id="catalog-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث باسم المتجر"
              aria-label="ابحث باسم المتجر"
            />
          </label>
          <label className="filter-label"><span>ترتيب المتاجر</span>
            <select value={sort} onChange={e => setSort(e.target.value)}>
              <option value="default">حسب الاسم</option><option value="available">الأكثر كوبونات</option>
            </select>
          </label>
          <div className="all-stores">
            {searchItems(stores, query, (s) => s.name)
              .sort((a, b) => Number(!couponsOf(a.name)) - Number(!couponsOf(b.name)) || (sort === "available" ? couponsOf(b.name) - couponsOf(a.name) : 0) || storeShortName(a.name).localeCompare(storeShortName(b.name), "ar"))
              .map((s) => (
                <Link
                  href={storePath(s.name)}
                  key={s.name}
                  className="store-card"
                >
                  <StoreLogo initial={s.initial} tone={s.tone} logoUrl={s.logoUrl}/>
                  <strong>{storeShortName(s.name)}</strong>
                  <span>
                    {couponsOf(s.name) ? couponCount(couponsOf(s.name)) : "قريباً"}
                  </span>
                  <small>
                    {couponsOf(s.name) ? "تصفح الكوبونات" : "دليل المتجر"}
                  </small>
                </Link>
              ))}
          </div>
          {!stores.some((s) => matchesSearch(s.name, query)) && (
            <div className="catalog-empty">
              <h2>لم نجد هذا المتجر</h2>
              <button
                className="button button--outline"
                onClick={() => setQuery("")}
              >
                مسح البحث
              </button>
            </div>
          )}
          </div>
        </div>
      )}
      {isDirectory && <CategoryDirectory names={categories.map(([name]) => name)} coupons={coupons} />}
      {location === "/deals" && <TopOffers onReveal={onReveal}/>}
      {location === RAMADAN_PATH && <RamadanPage onReveal={onReveal} />}
      {location === "/submit-coupon" && <SubmitCoupon />}
      {location === "/account" && <Profile />}
      {location === "/contact" && <ContactForm />}
      {location === "/report" && <SupportForm key={location} report />}
      {location === "/faq" && (
        <div className="faq-list">
          {(isLive ? [
            ["كيف أنسخ الكود؟", "اضغط نسخ الكود من البطاقة. اقرأ الشروط قبل استخدامه، وتحقق من الخصم عند الدفع."],
            ["كيف تتم مراجعة الأكواد؟", "تظهر علامة المراجعة فقط عندما يحدد فريق الإدارة أنه راجع الكود. صلاحية الخصم النهائية تعتمد على شروط المتجر."],
            ["أين تحفظ المفضلة؟", "تحفظ على هذا المتصفح والجهاز، وقد تختفي عند حذف بيانات الموقع."],
            ["هل أحتاج إلى حساب؟", "لا تحتاج إلى حساب للتصفح أو النسخ. تسجيل الدخول مخصص للإدارة حالياً."],
          ] : faqs).map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      )}
      {location === "/how-it-works" && (
        <div className="content-panel">
          <ol className="guide-list">
            <li>
              <h2>اختر المتجر أو التصنيف</h2>
              <p>تصفح المتاجر أو استخدم البحث للوصول إلى الكوبون المناسب.</p>
            </li>
            <li>
              <h2>اقرأ التفاصيل وانسخ الكود</h2>
              <p>
                افتح الكوبون، واقرأ الشروط، ثم انسخ الكود. يمكنك حفظه في
                المفضلة.
              </p>
            </li>
            <li>
              <h2>تحقق من العرض عند الدفع</h2>
              <p>
                في العروض الحقيقية، أدخل الكود لدى المتجر وتأكد من ظهور الخصم
                قبل الدفع. {!isLive && "الأكواد الحالية تجريبية."}
              </p>
            </li>
          </ol>
          <Link href="/coupons" className="button button--primary">
            استكشف الكوبونات
          </Link>
        </div>
      )}
      {legalPages[location] && <LegalContent page={legalPages[location]} icons={styledLegalIcons[location]} showTitle={!!styledLegalIcons[location]} showUpdated={location !== "/about"} />}
    </section>
  );
}

