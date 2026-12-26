import { storePath } from "@/lib/storeSlug";
import { useEffect, useState } from "react";
import AffiliateDisclosure from "./AffiliateDisclosure";
import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "wouter";
import { X, ThumbsUp, ThumbsDown, CalendarClock, Clock3, AlertCircle, Link2, Share2, Tag, ChevronDown, Check } from "lucide-react";
import { arabicDate } from "@/lib/arabicCount";
import "./CouponDialog.css";
import { timeAgo } from "@/lib/couponTime";
import { toast } from "sonner";
import { StoreLogo } from "./StoreLogo";
import type { Coupon } from "@/lib/catalog";
import { copyCouponCode } from "@/lib/couponAffiliate";
import { outboundPath, safeOutboundUrl } from "@/lib/outbound";
import { readSaved, saveLocal } from "@/lib/catalog";
import { trackCouponFeedback } from "@/lib/tracking";

/** What the reveal click already did: copied the code, opened the store in a new tab. */
export type CouponReveal = { copied: boolean; opened: boolean };

const VOTES_KEY = "coponya-code-votes";
type Vote = "yes" | "no";

export default function CouponDialog({ coupon, revealed, onClose, returnFocusTo }: { coupon: Coupon | null; revealed?: CouponReveal | null; onClose: () => void; returnFocusTo?: HTMLElement | null }) {
  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState<Vote | null>(null);
  const voteKey = coupon ? coupon.id || `${coupon.store}:${coupon.code}` : "";
  useEffect(() => {
    setCopied(false);
    const votes = readSaved<Record<string, Vote>>(VOTES_KEY, {});
    setVote(voteKey && votes && typeof votes === "object" ? votes[voteKey] ?? null : null);
  }, [coupon, voteKey]);
  useEffect(() => { if (revealed?.copied) setCopied(true); }, [revealed]);
  // The "copied" note fades after a few seconds, like a tooltip.
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 4000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  // The reveal click already opened the store, so this button only copies.
  const copy = async () => {
    if (!coupon?.code) return;
    const { copied } = await copyCouponCode(coupon, { open: () => {} });
    if (copied) setCopied(true);
    else toast.error("تعذر النسخ. حدد الكود وانسخه يدوياً.");
  };
  const answer = (worked: boolean) => {
    if (!coupon || vote) return;
    const value: Vote = worked ? "yes" : "no";
    setVote(value);
    const votes = readSaved<Record<string, Vote>>(VOTES_KEY, {});
    saveLocal(VOTES_KEY, { ...(votes && typeof votes === "object" ? votes : {}), [voteKey]: value });
    trackCouponFeedback(coupon.id, coupon.store, worked);
  };

  // Live coupons leave through /go/<store> so the click is counted; demo coupons keep their direct link.
  // Without a safe destination the button falls back to Coponya's own store page.
  const directUrl = safeOutboundUrl(coupon?.websiteUrl);
  const storeUrl = directUrl && coupon ? (coupon.isDemo === false ? outboundPath(coupon.store, coupon.id) : directUrl) : null;
  const demo = coupon?.isDemo !== false;
  const checked = demo ? "" : timeAgo(coupon?.verifiedAt);
  const [linkCopied, setLinkCopied] = useState(false);
  useEffect(() => setLinkCopied(false), [coupon]);
  const shareUrl = coupon && typeof window !== "undefined" ? `${window.location.origin}${storePath(coupon.store)}${coupon.id ? `?coupon=${encodeURIComponent(coupon.id)}` : ""}` : "";
  const shareText = coupon ? `${coupon.title} من ${coupon.store} على كوبونيا` : "";
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl); setLinkCopied(true); }
    catch { toast.error("تعذر نسخ الرابط. انسخه من الخانة."); }
  };
  const terms = coupon && (demo ? "مثال توضيحي لتجربة الموقع. لا تستخدم هذا الكود باعتباره عرضاً فعلياً." : coupon.terms || "راجع شروط المتجر والمنتجات المشمولة قبل استخدام الكود.");
  // One condition per line, without list markers the admin may have typed.
  const termLines = (terms || "").split(/\n+/).map(line => line.replace(/^\s*(?:[-•*]|\d+[.)-])\s*/, "").trim()).filter(Boolean);

  const [detailsOpen, setDetailsOpen] = useState(false);
  useEffect(() => setDetailsOpen(false), [coupon]);
  const kind = coupon?.code ? "كود" : "عرض";

  return <Dialog.Root open={!!coupon} onOpenChange={open => { if (!open) onClose(); }}><Dialog.Portal><Dialog.Overlay className="modal-backdrop coupon-reveal-overlay"/>{coupon && <Dialog.Content className="code-modal accessible-modal cm2" dir="rtl" onCloseAutoFocus={event => { if (returnFocusTo?.isConnected) { event.preventDefault(); returnFocusTo.focus(); } }}>
    <Dialog.Close className="cm2__close" aria-label="إغلاق"><X size={24}/></Dialog.Close>
    <div className="cm2__panel">
      <div className="cm2__notch"><span className={`cm2__tag ${coupon.code ? "" : "cm2__tag--deal"}`}><Tag size={16} aria-hidden="true"/> {kind}</span></div>
      <StoreLogo initial={coupon.initial} tone={coupon.tone} logoUrl={coupon.logoUrl} className="cm2__logo"/>
      <Dialog.Title className="cm2__title">{coupon.title}</Dialog.Title>
      <Dialog.Description className="sr-only">{coupon.description || `تفاصيل عرض ${coupon.store}`}</Dialog.Description>

      {coupon.code ? <div className="cm2__code-wrap">
        <div className="cm2__code">
          <strong dir="ltr" tabIndex={0} aria-label={`كود الخصم ${coupon.code}`}>{coupon.code}</strong>
          <button type="button" className="cm2__copy" onClick={copy}>{copied ? "تم النسخ" : "نسخ"}</button>
        </div>
        <p className="cm2__copied" role="status" aria-live="polite">{copied || revealed?.copied ? <><Check size={16} aria-hidden="true"/> تم نسخ الكود، الصقه في خانة الخصم عند الدفع</> : ""}</p>
      </div> : <p className="cm2__note">لا يحتاج هذا العرض إلى كود، يُطبَّق الخصم لدى المتجر.</p>}

      <p className="cm2__note">{revealed?.opened ? `فتحنا ${coupon.store} في تبويب جديد. إن لم يظهر لك، استخدم الزر التالي.` : coupon.code ? `انسخ الكود واذهب إلى "${coupon.store}"` : `اذهب إلى "${coupon.store}" لتحصل على العرض`}</p>

      {storeUrl ? <a href={storeUrl} target="_blank" rel="noopener noreferrer sponsored" className="cm2__shop">اذهب إلى المتجر<span className="sr-only"> (يفتح في نافذة جديدة)</span></a>
        : <Dialog.Close asChild><Link href={storePath(coupon.store)} className="cm2__shop">صفحة {coupon.store}</Link></Dialog.Close>}

      {coupon.code && !demo && <div className="code-modal__vote cm2__vote">
        <p>{vote ? "شكراً لك! رأيك يساعدنا في تحديث الأكواد." : "هل نجح الكود؟"}</p>
        {!vote && <>
          <button type="button" className="code-modal__yes" onClick={() => answer(true)}>نعم <ThumbsUp size={16} aria-hidden="true"/></button>
          <button type="button" className="code-modal__no" onClick={() => answer(false)}>لا <ThumbsDown size={16} aria-hidden="true"/></button>
        </>}
        {vote === "no" && <Link href={`/report?code=${encodeURIComponent(coupon.code)}`} onClick={onClose} className="code-modal__report">أخبرنا بالمشكلة</Link>}
      </div>}

      <button type="button" className="cm2__more" aria-expanded={detailsOpen} aria-controls="cm2-details" onClick={() => setDetailsOpen(v => !v)}>عرض التفاصيل <ChevronDown size={18} aria-hidden="true"/></button>
      <div id="cm2-details" className="cm2__details" hidden={!detailsOpen}>
        {coupon.description && <p>{coupon.description}</p>}
        {checked && <p className="cm2__line"><Clock3 size={15} aria-hidden="true"/> {`آخر تحقق: ${checked}`}</p>}
        {coupon.expiresAt && <p className="cm2__line"><CalendarClock size={15} aria-hidden="true"/> {`ينتهي في ${arabicDate(coupon.expiresAt)}`}</p>}
        {termLines.length > 0 && <section><h3>{demo ? "كود تجريبي" : "الشروط والأحكام"}</h3><ol>{termLines.map((line, i) => <li key={i}>{line}</li>)}</ol></section>}
        <div className="code-modal__share">
          <label><span>شارك الرابط</span><input readOnly value={shareUrl} onFocus={e => e.currentTarget.select()} dir="ltr" aria-label="رابط الكوبون"/></label>
          <div className="code-modal__share-actions">
            <button type="button" onClick={copyLink}><Link2 size={17} aria-hidden="true"/> {linkCopied ? "تم نسخ الرابط" : "نسخ الرابط"}</button>
            <a href={`https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`} target="_blank" rel="noopener noreferrer"><Share2 size={17} aria-hidden="true"/> واتساب</a>
            <a href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">𝕏</span> إكس</a>
            <Dialog.Close asChild><Link href={`/report${coupon.code ? `?code=${encodeURIComponent(coupon.code)}` : ""}`} className="code-modal__share-report"><AlertCircle size={17} aria-hidden="true"/> أبلغ عن الكود</Link></Dialog.Close>
          </div>
        </div>
      </div>
    </div>
    {!demo && <AffiliateDisclosure />}
  </Dialog.Content>}</Dialog.Portal></Dialog.Root>;
}
