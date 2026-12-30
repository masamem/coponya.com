import { storeShortName } from "@/lib/storeName";
import { storePath } from "@/lib/storeSlug";
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "wouter";
import { X, Link2, Share2, Tag, Check, CalendarDays, ThumbsUp, ThumbsDown } from "lucide-react";
import "./CouponDialog.css";
import { toast } from "sonner";
import { StoreLogo } from "./StoreLogo";
import type { Coupon } from "@/lib/catalog";
import { copyCouponCode } from "@/lib/couponAffiliate";
import { termLines } from "@/lib/couponTerms";
import { savedVote, sendVote } from "@/lib/couponVote";
import { trackCouponFeedback } from "@/lib/tracking";
import type { CouponReveal } from "@/lib/couponReveal";
import { outboundPath, safeOutboundUrl } from "@/lib/outbound";

export default function CouponDialog({ coupon: openCoupon, revealed: openReveal, onClose, returnFocusTo }: { coupon: Coupon | null; revealed?: CouponReveal | null; onClose: () => void; returnFocusTo?: HTMLElement | null }) {
  // The window keeps showing its last coupon while it fades out.
  const last = useRef({ coupon: openCoupon, revealed: openReveal });
  if (openCoupon) last.current = { coupon: openCoupon, revealed: openReveal };
  const { coupon, revealed } = last.current;
  const [copied, setCopied] = useState(false);
  const [used, setUsed] = useState<CouponReveal | null>(null);
  useEffect(() => {
    if (!openCoupon) return;
    setCopied(false);
    setUsed(null);
  }, [openCoupon]);
  // The button says "copied" for a few seconds; the note under it stays.
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 4000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  // Opened by "عرض الكوبون", the store is already in the other tab: "نسخ" only copies, and a
  // separate button goes to the store. Otherwise "نسخ" copies the code and opens the store in a
  // new tab. It is a real link whenever there is a store to open: browsers that block pop-ups also block window.open,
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
  useEffect(() => { if (openCoupon) setLinkCopied(false); }, [openCoupon]);
  const shareUrl = coupon && typeof window !== "undefined" ? `${window.location.origin}${storePath(coupon.store)}${coupon.id ? `?coupon=${encodeURIComponent(coupon.id)}` : ""}` : "";
  const storeName = coupon ? storeShortName(coupon.store) : "";
  const shareText = coupon ? `${coupon.title} من ${storeName} على كوبونيا` : "";
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl); setLinkCopied(true); }
    catch { toast.error("تعذر نسخ الرابط. حاول مرة أخرى."); }
  };
  const terms = coupon ? termLines(coupon.terms, coupon.expiresAt) : [];

  // "فعال / غير فعال" shows at once and is saved in the background; a failed save puts it back.
  const [vote, setVote] = useState<boolean | null>(null);
  useEffect(() => { if (openCoupon) setVote(openCoupon.id ? savedVote(openCoupon.id) : null); }, [openCoupon]);
  const currentId = useRef(coupon?.id);
  currentId.current = coupon?.id;
  const sendAnswer = async (worked: boolean) => {
    const id = coupon?.id;
    if (!id || vote === worked) return;
    const before = vote;
    setVote(worked);
    try { await sendVote(id, worked); trackCouponFeedback(id, coupon.store, worked); }
    catch {
      if (currentId.current === id) setVote(before);
      toast.error("تعذر حفظ تقييمك. حاول مرة أخرى.");
    }
  };
  const kind = coupon?.code ? "كود" : "عرض";

  return <Dialog.Root open={!!openCoupon} onOpenChange={open => { if (!open) onClose(); }}><Dialog.Portal><Dialog.Overlay className="modal-backdrop coupon-reveal-overlay cm2-shade"/>{coupon && <Dialog.Content className="code-modal accessible-modal cm2" dir="rtl" onCloseAutoFocus={event => { if (returnFocusTo?.isConnected) { event.preventDefault(); returnFocusTo.focus(); } }}>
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
          {storeUrl && !revealed?.opened
            ? <a href={storeUrl} target="_blank" rel="noopener noreferrer sponsored" className="cm2__copy" onClick={copy} aria-label={`نسخ الكود وفتح ${storeName} في تبويب جديد`}>{copied ? "تم النسخ" : "نسخ"}</a>
            : <button type="button" className="cm2__copy" onClick={copy}>{copied ? "تم النسخ" : "نسخ"}</button>}
        </div>
      </div> : <p className="cm2__note">لا يحتاج هذا العرض إلى كود، يُطبَّق الخصم لدى المتجر.</p>}

      <p className="cm2__note" role="status">{used?.copied ? <strong className="cm2__copied"><Check size={16} aria-hidden="true"/> تم نسخ الكود، الصقه في خانة الخصم عند الدفع</strong> : revealed?.opened ? (coupon.code ? `فتحنا لك ${storeName} في التبويب الآخر. انسخ الكود والصقه عند الدفع` : `فتحنا لك ${storeName} في التبويب الآخر. إن لم يظهر لك، استخدم الزر التالي.`) : used?.opened ? `فتحنا ${storeName} في تبويب آخر. إن لم يظهر لك، اضغط نسخ مرة أخرى.` : coupon.code ? (storeUrl ? `اضغط نسخ وسنفتح لك ${storeName} في تبويب جديد` : "انسخ الكود والصقه في خانة الخصم عند الدفع") : `اذهب إلى "${storeName}" لتحصل على العرض`}</p>

      {/* While the store isn't open yet, coupons with a code reach it through "نسخ". */}
      {(!coupon.code || revealed?.opened) && (storeUrl ? <a href={storeUrl} target="_blank" rel="noopener noreferrer sponsored" className="cm2__shop">اذهب إلى المتجر<span className="sr-only"> (يفتح في نافذة جديدة)</span></a>
        : <Dialog.Close asChild><Link href={storePath(coupon.store)} className="cm2__shop">صفحة {storeName}</Link></Dialog.Close>)}
      {!demo && terms.length > 0 && <ul className="cm2__terms" aria-label="شروط الاستخدام">{terms.map(line => <li key={line}>{line.startsWith("ينتهي في") ? <CalendarDays size={16} aria-hidden="true"/> : <Check size={16} aria-hidden="true"/>}<span>{line}</span></li>)}</ul>}
      </div>

      {demo && <p className="cm2__note">مثال توضيحي لتجربة الموقع. لا تستخدم هذا الكود باعتباره عرضاً فعلياً.</p>}

    </div>
    <div className="cm2__stub">
      <div className="cm2__share">
        <button type="button" onClick={copyLink}><Link2 size={17} aria-hidden="true"/> {linkCopied ? "تم نسخ الرابط" : "نسخ الرابط"}</button>
        <a href={`https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`} target="_blank" rel="noopener noreferrer"><Share2 size={17} aria-hidden="true"/> واتساب</a>
        <a href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">𝕏</span> إكس</a>
      </div>
      {!demo && coupon.id && <div className="cm2__vote" role="group" aria-label={`هل عمل ${kind === "كود" ? "الكود" : "العرض"}؟`}>
        <span role="status">{vote === null ? `هل عمل ${kind === "كود" ? "الكود" : "العرض"}؟` : "شكراً لك"}</span>
        <button type="button" className="cm2__yes" aria-pressed={vote === true} onClick={() => sendAnswer(true)}><ThumbsUp size={17} aria-hidden="true"/> فعال</button>
        <button type="button" className="cm2__no" aria-pressed={vote === false} onClick={() => sendAnswer(false)}><ThumbsDown size={17} aria-hidden="true"/> غير فعال</button>
      </div>}
    </div>
  </Dialog.Content>}</Dialog.Portal></Dialog.Root>;
}
