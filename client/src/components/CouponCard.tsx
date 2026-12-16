import { StoreLogo } from "@/components/StoreLogo";
import { Heart, BadgeCheck, Clock3, ChevronDown, Award, Trophy } from "lucide-react";
import type { Coupon } from "@/lib/catalog";
import { couponCopyOpensUrl } from "@/lib/couponAffiliate";
import { CodePeekButton } from "@/components/CodePeekButton";
import { CouponText } from "@/components/CouponText";
import { endsIn, timeAgo } from "@/lib/couponTime";

export function CouponCard({ coupon, onReveal, favorite, onFavorite, best = false }: {
  coupon: Coupon; onReveal: (coupon: Coupon) => void; favorite: boolean; onFavorite: () => void; best?: boolean;
}) {
  const featured = coupon.state === "featured";
  const demo = coupon.isDemo !== false;
  const opensStore = !!couponCopyOpensUrl(coupon);
  const verified = demo ? "" : timeAgo(coupon.verifiedAt);
  const expiry = endsIn(coupon.expiresAt);
  return <article className={`coupon-card coupon-ticket ${best ? "coupon-ticket--best" : featured ? "coupon-ticket--featured" : ""}`}>
    {best ? <div className="coupon-ticket__banner coupon-ticket__banner--best"><Trophy size={15} aria-hidden="true"/> أفضل عرض في {coupon.store}{demo ? " · تجريبي" : ""}</div> : featured && <div className="coupon-ticket__banner"><Award size={15} aria-hidden="true"/> عرض بارز{demo ? " · تجريبي" : ""}</div>}
    <div className="coupon-ticket__body">
      <div className="coupon-ticket__discount"><strong dir="auto">{coupon.discount || "عرض"}</strong><span>{coupon.discount ? "خصم" : "خاص"}</span></div>
      <div className="coupon-ticket__info">
        <div className="coupon-ticket__meta"><span className="coupon-ticket__brand"><StoreLogo initial={coupon.initial} tone={coupon.tone} logoUrl={coupon.logoUrl}/>{coupon.store}</span>{demo ? <span>عرض تجريبي</span> : verified ? <span><BadgeCheck size={14} aria-hidden="true"/> تم التحقق {verified}</span> : coupon.verifiedAt ? <span><BadgeCheck size={14} aria-hidden="true"/> تم التحقق</span> : null}</div>
        <h3>{coupon.title}</h3>
        <details className="coupon-ticket__details"><summary>عرض التفاصيل <ChevronDown size={14} aria-hidden="true"/></summary><p><CouponText coupon={coupon} text={coupon.description} onReveal={onReveal}/></p><p>{demo ? "مثال توضيحي لتجربة الموقع، وليس عرضاً فعلياً." : <CouponText coupon={coupon} text={coupon.terms || "راجع شروط المتجر قبل استخدام الكود."} onReveal={onReveal}/>}</p></details>
      </div>
      <div className="coupon-ticket__actions">{coupon.code ? <CodePeekButton coupon={coupon} onReveal={onReveal} label={`إظهار ${coupon.code ? "كود" : "تفاصيل عرض"} ${coupon.store}: ${coupon.title}${opensStore ? `، ونسخه وفتح ${coupon.store} في نافذة جديدة` : ""}`}/> : <button className="button button--primary coupon-ticket__reveal" onClick={() => onReveal(coupon)} aria-label={`إظهار ${coupon.code ? "كود" : "تفاصيل عرض"} ${coupon.store}: ${coupon.title}${opensStore ? `، ونسخه وفتح ${coupon.store} في نافذة جديدة` : ""}`}>اذهب للعرض</button>}{expiry && <span className="coupon-ticket__expiry"><Clock3 size={13} aria-hidden="true"/> {expiry}</span>}</div>
      <button className={`icon-button coupon-ticket__favorite ${favorite ? "is-favorite" : ""}`} onClick={onFavorite} aria-pressed={favorite} aria-label={favorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}><Heart size={17} fill={favorite ? "currentColor" : "none"}/></button>
    </div>
  </article>;
}
