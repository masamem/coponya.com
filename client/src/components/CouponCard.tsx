import { storeShortName } from "@/lib/storeName";
import { useState } from "react";
import { Heart, Check, User, Clock3, Share2, ChevronDown, Award, Trophy, BadgeCheck } from "lucide-react";
import { StoreLogo } from "@/components/StoreLogo";
import type { Coupon } from "@/lib/catalog";
import { couponCopyOpensUrl } from "@/lib/couponAffiliate";
import { CodePeekButton } from "@/components/CodePeekButton";
import { endsIn, timeAgo } from "@/lib/couponTime";
import { arabicDate } from "@/lib/arabicCount";
import { benefitLabel, splitTitle } from "@/lib/couponValue";
import { storePath } from "@/lib/storeSlug";
import { MASKED_CODE } from "@/lib/hideCodes";
import "./CouponCard.css";

/**
 * Coupon card laid out like coponsa.com's list cards: discount and title on the right, the
 * "عرض الكوبون" button on the left, and a footer bar with "عرض التفاصيل", the verified mark,
 * the users count (when known) and the save/share icons.
 */
export function CouponCard({ coupon, onReveal, favorite, onFavorite, best = false }: {
  coupon: Coupon; onReveal: (coupon: Coupon) => void; favorite: boolean; onFavorite: () => void; best?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [shared, setShared] = useState(false);
  const featured = coupon.state === "featured";
  const demo = coupon.isDemo !== false;
  const opensStore = !coupon.code && !!couponCopyOpensUrl(coupon);
  const expiry = endsIn(coupon.expiresAt);
  const verified = demo ? "" : timeAgo(coupon.verifiedAt);
  const uses = coupon.uses.replace(/\s*شخص$/, "");
  const storeName = storeShortName(coupon.store);
  const label = `إظهار ${coupon.code ? "كود" : "تفاصيل عرض"} ${storeName}: ${coupon.title}${opensStore ? `، مع فتح ${storeName} في تبويب جديد` : ""}`;
  const benefit = benefitLabel(coupon);
  // Every coupon with a code gets the same "how to use" line, with the code shown in full.
  const howTo = coupon.code ? <>استخدم كود <a href={couponCopyOpensUrl(coupon) || storePath(coupon.store)} rel="nofollow sponsored" className="cpn__code" onClick={e => { e.preventDefault(); onReveal(coupon); }}><bdi dir="ltr">{coupon.code}</bdi></a> للحصول على {coupon.discount ? `${benefit} ${coupon.discount}` : "هذا العرض"} على طلبك من {storeName}.</> : null;
  const { lead, rest } = splitTitle(coupon);
  const showDescription = coupon.description && !(howTo && coupon.description.includes(MASKED_CODE));
  const detailsId = `cpn-details-${(coupon.id || coupon.title).replace(/[^\w-]/g, "").slice(0, 40) || "x"}`;

  async function share() {
    const url = `${window.location.origin}${storePath(coupon.store)}${coupon.id ? `?coupon=${encodeURIComponent(coupon.id)}` : ""}`;
    try {
      if (navigator.share) await navigator.share({ title: coupon.title, url });
      else { await navigator.clipboard.writeText(url); setShared(true); setTimeout(() => setShared(false), 1800); }
    } catch { /* the person closed the share sheet */ }
  }

  const stats = <>
    {uses && <span><User size={13} aria-hidden="true"/> {`${uses} مستخدم`}</span>}{" "}
    {expiry && <span><Clock3 size={13} aria-hidden="true"/> {expiry}</span>}
  </>;

  return <article className={`cpn ${best ? "cpn--best" : featured ? "cpn--featured" : ""}`}>
    {best ? <div className="cpn__banner"><Trophy size={14} aria-hidden="true"/> أفضل عرض في {storeName}{demo ? " · تجريبي" : ""}</div> : featured && <div className="cpn__banner"><Award size={14} aria-hidden="true"/> عرض بارز{demo ? " · تجريبي" : ""}</div>}
    <div className="cpn__inner">
    <div className="cpn__body">
      <div className="cpn__discount"><strong dir="auto">{coupon.discount || "عرض"}</strong>{" "}<span>{coupon.discount ? benefit : "خاص"}</span></div>
      <div className="cpn__meta"><span className="cpn__brand"><StoreLogo initial={coupon.initial} tone={coupon.tone} logoUrl={coupon.logoUrl}/>{storeName}</span>{" "}{demo ? <span>عرض تجريبي</span> : verified ? <span><BadgeCheck size={14} aria-hidden="true"/> {`تم التحقق ${verified}`}</span> : coupon.verifiedAt ? <span><BadgeCheck size={14} aria-hidden="true"/> تم التحقق</span> : null}</div>
      <h3 className="cpn__title">{lead && <span className="sr-only">{lead}</span>}{rest}</h3>
      <div className="cpn__side">
        <div className="cpn__stats cpn__stats--top">{stats}</div>
        {coupon.code
          ? <CodePeekButton coupon={coupon} onReveal={onReveal} className="cpn__cta" label={label}/>
          : <button type="button" className="cpn__cta cpn__cta--plain" onClick={() => onReveal(coupon)} aria-label={label}>اذهب للعرض</button>}
      </div>
    </div>
    <div className="cpn__bar">
      <button type="button" className="cpn__more" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen(v => !v)}>عرض التفاصيل <ChevronDown size={13} aria-hidden="true"/></button>
      <div className="cpn__stats cpn__stats--bar">{stats}</div>
      <div className="cpn__icons">
        <button type="button" className={favorite ? "is-on" : ""} onClick={onFavorite} aria-pressed={favorite} aria-label={favorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}><Heart size={16} fill={favorite ? "currentColor" : "none"}/></button>
        <button type="button" onClick={share} aria-label={`مشاركة ${coupon.title}`}>{shared ? <Check size={16}/> : <Share2 size={16}/>}</button>
      </div>
    </div>
    <div id={detailsId} className="cpn__details" hidden={!open}>
      {howTo && <p>{howTo}</p>}
      {showDescription && <p>{coupon.description}</p>}
      <p>{demo ? "مثال توضيحي لتجربة الموقع، وليس عرضاً فعلياً." : coupon.terms || "راجع شروط المتجر قبل استخدام الكود."}</p>
      {!demo && <p>{coupon.expiresAt ? `ينتهي في ${arabicDate(coupon.expiresAt)}.` : /تاريخ انتهاء/.test(coupon.terms || "") ? "" : "لم يعلن المتجر تاريخ انتهاء لهذا العرض."}</p>}
    </div>
    </div>
  </article>;
}
