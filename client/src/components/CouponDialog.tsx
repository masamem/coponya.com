import { storePath } from "@/lib/storeSlug";
import { useEffect, useState } from "react";
import AffiliateDisclosure from "./AffiliateDisclosure";
import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "wouter";
import { X, ThumbsUp, ThumbsDown, CalendarClock, ArrowUpLeft, Clock3, AlertCircle, Link2, Share2 } from "lucide-react";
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

  return <Dialog.Root open={!!coupon} onOpenChange={open => { if (!open) onClose(); }}><Dialog.Portal><Dialog.Overlay className="modal-backdrop coupon-reveal-overlay"/>{coupon && <Dialog.Content className="code-modal accessible-modal" dir="rtl" onCloseAutoFocus={event => { if (returnFocusTo?.isConnected) { event.preventDefault(); returnFocusTo.focus(); } }}>
    <Dialog.Close className="icon-button code-modal__close" aria-label="إغلاق"><X size={21}/></Dialog.Close>
    <header className="code-modal__head">
      <div className="code-modal__head-text">
        <Dialog.Title className="code-modal__title">{coupon.discount ? <><strong dir="auto">{coupon.discount}</strong> خصم</> : <strong>عرض خاص</strong>}</Dialog.Title>
        <p className="code-modal__subtitle">{coupon.title}{!coupon.title.includes(coupon.store) && <> · {coupon.store}</>}</p>
      </div>
      <StoreLogo initial={coupon.initial} tone={coupon.tone} logoUrl={coupon.logoUrl} className="code-modal__logo"/>
    </header>
    <Dialog.Description className="sr-only">{coupon.description || `تفاصيل عرض ${coupon.store}`}</Dialog.Description>

    {coupon.code ? <div className="code-modal__code-wrap">
      <span className={`code-modal__copied ${copied ? "is-on" : ""}`} role="status" aria-live="polite">{copied ? "تم النسخ إلى الحافظة!" : ""}</span>
      <div className="code-modal__code">
        <strong dir="ltr" tabIndex={0} aria-label={`كود الخصم ${coupon.code}`}>{coupon.code}</strong>
        <button type="button" className="code-modal__copy" onClick={copy}>{copied ? "تم" : "نسخ"}</button>
      </div>
    </div> : <p className="code-modal__nocode">لا يحتاج هذا العرض إلى كود، يُطبَّق الخصم لدى المتجر.</p>}
    {checked && <p className="code-modal__checked"><Clock3 size={14} aria-hidden="true"/> آخر تحقق: {checked}</p>}

    {storeUrl ? <a href={storeUrl} target="_blank" rel="noopener noreferrer sponsored" className="code-modal__shop">خذني إلى {coupon.store} <ArrowUpLeft size={18} aria-hidden="true"/><span className="sr-only">يفتح في نافذة جديدة</span></a>
      : <Dialog.Close asChild><Link href={storePath(coupon.store)} className="code-modal__shop">صفحة {coupon.store}</Link></Dialog.Close>}

    {revealed?.opened && <p className="code-modal__hint">فتحنا {coupon.store} في نافذة جديدة. الصق الكود في خانة الخصم عند الدفع.</p>}

    {coupon.code && !demo && <div className="code-modal__vote">
      <p>{vote ? "شكراً لك! رأيك يساعدنا في تحديث الأكواد." : "هل نجح الكود؟"}</p>
      {!vote && <>
        <button type="button" className="code-modal__yes" onClick={() => answer(true)}>نعم <ThumbsUp size={16} aria-hidden="true"/></button>
        <button type="button" className="code-modal__no" onClick={() => answer(false)}>لا <ThumbsDown size={16} aria-hidden="true"/></button>
      </>}
      {vote === "no" && <Link href={`/report?code=${encodeURIComponent(coupon.code)}`} onClick={onClose} className="code-modal__report">أخبرنا بالمشكلة</Link>}
    </div>}

    <div className="code-modal__share">
      <label><span>شارك الرابط</span><input readOnly value={shareUrl} onFocus={e => e.currentTarget.select()} dir="ltr" aria-label="رابط الكوبون"/></label>
      <div className="code-modal__share-actions">
        <button type="button" onClick={copyLink}><Link2 size={17} aria-hidden="true"/> {linkCopied ? "تم نسخ الرابط" : "نسخ الرابط"}</button>
        <a href={`https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`} target="_blank" rel="noopener noreferrer"><Share2 size={17} aria-hidden="true"/> واتساب</a>
        <a href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">𝕏</span> إكس</a>
        <Dialog.Close asChild><Link href={`/report${coupon.code ? `?code=${encodeURIComponent(coupon.code)}` : ""}`} className="code-modal__share-report"><AlertCircle size={17} aria-hidden="true"/> أبلغ عن الكود</Link></Dialog.Close>
      </div>
    </div>

    {(coupon.expiresAt || termLines.length > 0) && <div className="code-modal__info">
      {coupon.expiresAt && <section><h3>معلومات مهمة</h3><p className="code-modal__expiry"><CalendarClock size={18} aria-hidden="true"/> ينتهي في {coupon.expiresAt}</p></section>}
      {termLines.length > 0 && <section><h3>{demo ? "كود تجريبي" : "الشروط والأحكام"}</h3><ol>{termLines.map((line, i) => <li key={i}>{line}</li>)}</ol></section>}
    </div>}
    {!demo && <AffiliateDisclosure />}
  </Dialog.Content>}</Dialog.Portal></Dialog.Root>;
}
