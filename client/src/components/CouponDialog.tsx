import { storeShortName } from "@/lib/storeName";
import { storePath } from "@/lib/storeSlug";
import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "wouter";
import { X, AlertCircle, Link2, Share2, Tag, Check } from "lucide-react";
import "./CouponDialog.css";
import { toast } from "sonner";
import { StoreLogo } from "./StoreLogo";
import type { Coupon } from "@/lib/catalog";
import { copyCouponCode } from "@/lib/couponAffiliate";
import type { CouponReveal } from "@/lib/couponReveal";
import { outboundPath, safeOutboundUrl } from "@/lib/outbound";

export default function CouponDialog({ coupon, revealed, onClose, returnFocusTo }: { coupon: Coupon | null; revealed?: CouponReveal | null; onClose: () => void; returnFocusTo?: HTMLElement | null }) {
  const [copied, setCopied] = useState(false);
  const [used, setUsed] = useState<CouponReveal | null>(null);
  useEffect(() => {
    setCopied(false);
    setUsed(null);
  }, [coupon]);
  // The button says "copied" for a few seconds; the note under it stays.
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 4000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  // Like coponsa.com, "نسخ" copies the code and opens the store in a new tab. It is a real link
  // whenever there is a store to open: browsers that block pop-ups also block window.open,
  // even on a click, but they still follow a link. So the copy itself opens nothing.
  const copy = async () => {
    if (!coupon?.code) return;
    const result = await copyCouponCode(coupon, { open: () => {} });
    setUsed(result);
    if (result.copied) setCopied(true);
    else toast.error("تعذر النسخ. حدد الكود وانسخه يدوياً.");
  };

  // Live coupons leave through /go/<store> so the click is counted; demo coupons keep their direct link.
  // Without a safe destination the button falls back to Coponya's own store page.
  const directUrl = safeOutboundUrl(coupon?.websiteUrl);
  const storeUrl = directUrl && coupon ? (coupon.isDemo === false ? outboundPath(coupon.store, coupon.id) : directUrl) : null;
  const demo = coupon?.isDemo !== false;
  const [linkCopied, setLinkCopied] = useState(false);
  useEffect(() => setLinkCopied(false), [coupon]);
  const shareUrl = coupon && typeof window !== "undefined" ? `${window.location.origin}${storePath(coupon.store)}${coupon.id ? `?coupon=${encodeURIComponent(coupon.id)}` : ""}` : "";
  const storeName = coupon ? storeShortName(coupon.store) : "";
  const shareText = coupon ? `${coupon.title} من ${storeName} على كوبونيا` : "";
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl); setLinkCopied(true); }
    catch { toast.error("تعذر نسخ الرابط. انسخه من الخانة."); }
  };
  const kind = coupon?.code ? "كود" : "عرض";

  return <Dialog.Root open={!!coupon} onOpenChange={open => { if (!open) onClose(); }}><Dialog.Portal><Dialog.Overlay className="modal-backdrop coupon-reveal-overlay"/>{coupon && <Dialog.Content className="code-modal accessible-modal cm2" dir="rtl" onCloseAutoFocus={event => { if (returnFocusTo?.isConnected) { event.preventDefault(); returnFocusTo.focus(); } }}>
    <Dialog.Close className="cm2__close" aria-label="إغلاق"><X size={24}/></Dialog.Close>
    <div className="cm2__panel">
      <div className="cm2__notch"><span className={`cm2__tag ${coupon.code ? "" : "cm2__tag--deal"}`}><Tag size={16} aria-hidden="true"/> {kind}</span></div>
      <div className="cm2__intro">
      <StoreLogo initial={coupon.initial} tone={coupon.tone} logoUrl={coupon.logoUrl} className="cm2__logo"/>
      <Dialog.Title className="cm2__title">{coupon.title}</Dialog.Title>
      <Dialog.Description className="sr-only">{coupon.description || `تفاصيل عرض ${storeName}`}</Dialog.Description>
      </div>

      <div className="cm2__main">
      {coupon.code ? <div className="cm2__code-wrap">
        <div className="cm2__code">
          <strong dir="ltr" tabIndex={0} aria-label={`كود الخصم ${coupon.code}`}>{coupon.code}</strong>
          {storeUrl
            ? <a href={storeUrl} target="_blank" rel="noopener noreferrer sponsored" className="cm2__copy" onClick={copy} aria-label={`نسخ الكود وفتح ${storeName} في تبويب جديد`}>{copied ? "تم النسخ" : "نسخ"}</a>
            : <button type="button" className="cm2__copy" onClick={copy}>{copied ? "تم النسخ" : "نسخ"}</button>}
        </div>
        <p className="cm2__copied" role="status" aria-live="polite">{used?.copied ? <><Check size={16} aria-hidden="true"/> تم نسخ الكود، الصقه في خانة الخصم عند الدفع</> : ""}</p>
      </div> : <p className="cm2__note">لا يحتاج هذا العرض إلى كود، يُطبَّق الخصم لدى المتجر.</p>}

      <p className="cm2__note">{revealed?.opened ? `فتحنا ${storeName} في تبويب آخر. إن لم يظهر لك، استخدم الزر التالي.` : used?.opened ? `فتحنا ${storeName} في تبويب آخر. إن لم يظهر لك، اضغط نسخ مرة أخرى.` : coupon.code ? (storeUrl ? `اضغط نسخ وسنفتح لك ${storeName} في تبويب جديد` : "انسخ الكود والصقه في خانة الخصم عند الدفع") : `اذهب إلى "${storeName}" لتحصل على العرض`}</p>

      {/* Coupons with a code reach the store through "نسخ"; only offers need this button. */}
      {!coupon.code && (storeUrl ? <a href={storeUrl} target="_blank" rel="noopener noreferrer sponsored" className="cm2__shop">اذهب إلى المتجر<span className="sr-only"> (يفتح في نافذة جديدة)</span></a>
        : <Dialog.Close asChild><Link href={storePath(coupon.store)} className="cm2__shop">صفحة {storeName}</Link></Dialog.Close>)}
      </div>

      {demo && <p className="cm2__note">مثال توضيحي لتجربة الموقع. لا تستخدم هذا الكود باعتباره عرضاً فعلياً.</p>}

      <div className="code-modal__share cm2__share">
        <label><span>شارك الرابط</span><input readOnly value={shareUrl} onFocus={e => e.currentTarget.select()} dir="ltr" aria-label="رابط الكوبون"/></label>
        <div className="code-modal__share-actions">
          <button type="button" onClick={copyLink}><Link2 size={17} aria-hidden="true"/> {linkCopied ? "تم نسخ الرابط" : "نسخ الرابط"}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`} target="_blank" rel="noopener noreferrer"><Share2 size={17} aria-hidden="true"/> واتساب</a>
          <a href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">𝕏</span> إكس</a>
          <Dialog.Close asChild><Link href={`/report${coupon.code ? `?code=${encodeURIComponent(coupon.code)}` : ""}`} className="code-modal__share-report"><AlertCircle size={17} aria-hidden="true"/> أبلغ عن الكود</Link></Dialog.Close>
        </div>
      </div>
    </div>
  </Dialog.Content>}</Dialog.Portal></Dialog.Root>;
}
