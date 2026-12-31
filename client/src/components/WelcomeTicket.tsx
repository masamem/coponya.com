import { useEffect, useLayoutEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { CalendarDays, Check, Scissors, Search, X } from "lucide-react";
import { toast } from "sonner";
import "./WelcomeTicket.css";
import { logoUrl } from "@/lib/brandLogo";
import { StoreLogo } from "./StoreLogo";
import type { Coupon } from "@/lib/catalog";
import { copyCouponCode, couponCopyOpensUrl } from "@/lib/couponAffiliate";
import { benefitLabel } from "@/lib/couponValue";
import { storeShortName } from "@/lib/storeName";
import { CONSENT_EVENT, hasOptionalTools, readConsent } from "@/lib/tracking";
import { WELCOME_DELAY_MS, WELCOME_KEY, WELCOME_SHRINK_MS, couponOfTheDay, dailyCandidates, welcomeDue, welcomeTerms } from "@/lib/welcomeTicket";

/** Phones, and any window too short for the hanging ticket, get the small card at the bottom. */
const HANGING = "(min-width: 701px) and (min-height: 600px)";
const CALM = "(prefers-reduced-motion: reduce)";

/** Something else already has the visitor's attention: another window, a shared coupon link, or a field being typed in. */
const isBusy = () => document.hidden
  || new URLSearchParams(window.location.search).has("coupon")
  || !!document.querySelector('[role="dialog"],[role="alertdialog"]')
  || !!document.activeElement?.matches("input,textarea,select");

/**
 * A ticket that swings in and tears along its dotted line. The first one introduces Coponya and leads
 * to the search; later ones hold the code of the day. Once a week per
 * browser, a few seconds after the page opens (or after the privacy message, when there is one, is answered), never over another window
 * (`blocked`: a coupon window, the menu or a search). The phone card then shrinks to a small tab
 * at the edge of the screen, which opens it again.
 */
export default function WelcomeTicket({ coupons, blocked, onSearch }: { coupons: readonly Coupon[]; blocked: boolean; onSearch: () => void }) {
  const [view, setView] = useState<"hanging" | "card" | "tab" | null>(null);
  const [consented, setConsented] = useState(false);
  useEffect(() => {
    const update = () => setConsented(!hasOptionalTools || !!readConsent());
    update();
    window.addEventListener(CONSENT_EVENT, update);
    return () => window.removeEventListener(CONSENT_EVENT, update);
  }, []);
  const picks = dailyCandidates(coupons);
  const [first, setFirst] = useState(true);
  const coupon = first ? null : couponOfTheDay(coupons);
  const ready = picks.length > 0 && consented && !blocked && !view;
  useEffect(() => {
    if (!ready) return;
    let timer = 0;
    const attempt = () => {
      try {
        const saved = localStorage.getItem(WELCOME_KEY);
        if (!welcomeDue(saved)) return;
        if (isBusy()) { timer = window.setTimeout(attempt, 2000); return; }
        // Saved first: a browser that can't remember it would show the ticket on every visit.
        localStorage.setItem(WELCOME_KEY, String(Date.now()));
        setFirst(!saved);
      } catch { return; }
      setView(window.matchMedia(HANGING).matches ? "hanging" : "card");
    };
    timer = window.setTimeout(attempt, WELCOME_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [ready]);
  const [reopened, setReopened] = useState(false);
  // Something opened over the card, or the window changed shape.
  useEffect(() => { if (blocked) setView(null); }, [blocked]);
  useEffect(() => {
    if (!view) return;
    const media = window.matchMedia(HANGING);
    const close = () => setView(null);
    media.addEventListener("change", close);
    return () => media.removeEventListener("change", close);
  }, [view]);

  if (!picks.length || !view) return null;
  const label = coupon ? `كود اليوم من ${storeShortName(coupon.store)}` : "قبل ما تدفع، شيّك على كوبونيا";
  const ticket = { coupon, stores: picks, onSearch, onClose: () => setView(null) };
  const close = ticket.onClose;
  if (view === "tab") return <button type="button" className="wt-tab" dir="rtl" aria-label={`فتح: ${label}`} onClick={() => { setReopened(true); setView("card"); }}>
    {coupon ? <><StoreLogo initial={coupon.initial} tone={coupon.tone} logoUrl={coupon.logoUrl} className="wt__logo"/><strong>{coupon.discount}</strong></>
      : <><img className="wt__icon" src={ICON} alt=""/><strong>وفّر</strong></>}
  </button>;
  if (view === "card") return <aside className="wt wt--card" dir="rtl" aria-label={label}><Ticket {...ticket} card reopened={reopened} onShrink={() => setView("tab")}/></aside>;
  return <Dialog.Root open onOpenChange={open => { if (!open) close(); }}><Dialog.Portal>
    <Dialog.Overlay className="wt__shade"/>
    <Dialog.Content className="wt wt--hanging" dir="rtl" aria-describedby={undefined} onOpenAutoFocus={event => { event.preventDefault(); (event.currentTarget as HTMLElement | null)?.focus(); }}>
      <Dialog.Title className="sr-only">{label}</Dialog.Title>
      <Ticket {...ticket} card={false}/>
    </Dialog.Content>
  </Dialog.Portal></Dialog.Root>;
}

const ICON = "/brand/coponya-icon.svg?v=20261030-colors";

/** A pendulum losing its swing, as animation steps. */
function swing(size: number, turns: number, fade: number): Keyframe[] {
  return Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const angle = size * Math.exp(-fade * t) * Math.cos(turns * 2 * Math.PI * t) * (1 - t);
    return { transform: `rotate(${angle.toFixed(3)}deg)` };
  });
}
/** From the small tab at the bottom right to the full card. */
const TUCKED: Keyframe[] = [{ opacity: 0, transform: "translateX(12px) scale(.2)" }, { opacity: 1, transform: "none" }];
const SCRAPS = [0, 1, 2, 3, 4, 5, 6, 7];

function Ticket({ coupon, stores, card, reopened, onSearch, onClose, onShrink }: { coupon: Coupon | null; stores: readonly Coupon[]; onSearch: () => void; card: boolean; reopened?: boolean; onClose: () => void; onShrink?: () => void }) {
  // Without motion, or back from the small tab, the ticket is simply already open.
  const [phase, setPhase] = useState<"covered" | "ripping" | "open">(() => reopened || window.matchMedia(CALM).matches ? "open" : "covered");
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const play = (part: string, frames: Keyframe[], options: KeyframeAnimationOptions) =>
    root.current?.querySelector(`[data-part="${part}"]`)?.animate(frames, { fill: "backwards", ...options });

  useLayoutEffect(() => {
    if (reopened) {
      root.current?.querySelector<HTMLElement>(".wt__copy")?.focus({ preventScroll: true });
      if (!window.matchMedia(CALM).matches) play("drop", TUCKED, { duration: 260, easing: "cubic-bezier(.2,.8,.3,1)" });
      return;
    }
    if (phase !== "covered") return;
    const running = card ? [
      play("drop", [{ transform: "translateY(280px)" }, { transform: "none" }], { duration: 560, easing: "cubic-bezier(.2,.9,.3,1.1)" }),
      play("hang", swing(3.4, 2.4, 1.8), { duration: 2400 }),
    ] : [
      play("drop", [{ transform: "translateY(-110vh)" }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.2,.9,.3,1.08)" }),
      play("hang", swing(11, 2.6, 1.6), { duration: 3600 }),
    ];
    return () => running.forEach(animation => animation?.cancel());
    // Entrance only: tearing must not cut the swing short.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (phase !== "covered") return;
    const timer = window.setTimeout(() => setPhase("ripping"), card ? 2000 : 2300);
    return () => window.clearTimeout(timer);
  }, [phase, card]);
  useLayoutEffect(() => {
    if (phase !== "ripping") return;
    const pop: Keyframe[] = [{ transform: "scale(.93)" }, { transform: "scale(1.03)", offset: .6 }, { transform: "none" }];
    const slow = "cubic-bezier(.5,0,.9,.6)", pull = "cubic-bezier(.3,0,.8,.5)", drop = "cubic-bezier(.45,0,.95,.6)";
    if (card) {
      play("cover", [
        { transform: "none", easing: slow },
        { transform: "rotate(5deg)", offset: .16, easing: pull },
        { transform: "rotate(15deg) translateX(-4px)", offset: .4, easing: drop },
        { transform: "translate(-60px,360px) rotate(46deg)" },
      ], { duration: 1050, fill: "both" });
      play("kick", swing(1.6, 2.5, 2), { duration: 1300, delay: 400, fill: "none" });
    } else {
      play("cover", [
        { transform: "none", easing: slow },
        { transform: "rotate(-4deg)", offset: .16, easing: pull },
        { transform: "rotate(-13deg) translateY(4px)", offset: .4, easing: drop },
        { transform: "translate(70px,100vh) rotate(-52deg)" },
      ], { duration: 1150, fill: "both" });
      play("kick", swing(-3.2, 2.5, 2), { duration: 1700, delay: 440, fill: "none" });
      SCRAPS.forEach(i => {
        const side = i / (SCRAPS.length - 1) * 2 - 1;
        play(`scrap${i}`, [
          { opacity: 1, transform: "none", easing: "cubic-bezier(.2,.7,.6,1)" },
          { opacity: 1, transform: `translate(${side * 45}px,${8 + i % 3 * 8}px) rotate(${side * 120}deg)`, offset: .3, easing: slow },
          { opacity: 0, transform: `translate(${side * 90}px,${300 + i % 4 * 30}px) rotate(${side * 420}deg)` },
        ], { duration: 1000 + i % 3 * 120, delay: 60 + i * 45, fill: "none" });
      });
    }
    play("code", pop, { duration: 480, delay: card ? 360 : 380, easing: "ease-out" });
    // The torn part is about to go: keep the keyboard inside the window.
    if (root.current?.querySelector('[data-part="cover"]')?.contains(document.activeElement)) root.current.querySelector<HTMLElement>(".wt__copy")?.focus();
    const timer = window.setTimeout(() => setPhase("open"), card ? 1050 : 1150);
    return () => window.clearTimeout(timer);
  }, [phase, card]);

  // The open phone card gives the page back after a while, but not under a finger or the keyboard's focus.
  const shrink = useRef(onShrink);
  shrink.current = onShrink;
  useEffect(() => {
    const element = root.current;
    if (!card || phase !== "open" || !element) return;
    let timer = 0;
    let leaving: Animation | undefined;
    const wait = () => {
      window.clearTimeout(timer);
      leaving?.cancel();
      timer = window.setTimeout(() => {
        if (element.querySelector(":focus-visible")) { wait(); return; }
        if (window.matchMedia(CALM).matches) { shrink.current?.(); return; }
        leaving = play("drop", [...TUCKED].reverse(), { duration: 260, easing: "ease-in", fill: "forwards" });
        timer = window.setTimeout(() => shrink.current?.(), 260);
      }, WELCOME_SHRINK_MS);
    };
    wait();
    element.addEventListener("pointerdown", wait);
    return () => { window.clearTimeout(timer); element.removeEventListener("pointerdown", wait); };
  }, [phase, card]);

  // As in the coupon window: a real link opens the store, so pop-up blockers let it through.
  const copy = async () => {
    if (!coupon) return;
    const result = await copyCouponCode(coupon, { open: () => {} });
    if (result.copied) setCopied(true);
    else toast.error("تعذر النسخ. حدد الكود وانسخه يدوياً.");
  };
  const storeName = coupon ? storeShortName(coupon.store) : "";
  const storeUrl = (coupon && couponCopyOpensUrl(coupon)) ?? undefined;
  const terms = coupon ? welcomeTerms(coupon).slice(0, card ? 1 : 2) : [];
  const logo = (c: Coupon) => <StoreLogo key={c.id} initial={c.initial} tone={c.tone} logoUrl={c.logoUrl} className="wt__logo"/>;
  const brand = <img className="wt__brand" src={logoUrl} alt="كوبونيا" width="1356" height="535"/>;
  const TermIcon = ({ line }: { line: string }) => line.startsWith("ينتهي في") ? <CalendarDays size={16} aria-hidden="true"/> : <Check size={16} aria-hidden="true"/>;

  return <div ref={root} className="wt__drop" data-part="drop"><div className="wt__hang" data-part="hang"><div className="wt__kick" data-part="kick">
    <div className="wt__paper">
      <div className="wt__top">
        {!coupon && (card ? <><img className="wt__icon" src={ICON} alt=""/><strong className="wt__side-name">كوبونيا</strong></>
          : <>{brand}<p className="wt__headline">قبل ما تدفع،<br/>شيّك على كوبونيا</p></>)}
        {coupon && <>
          {card ? logo(coupon) : brand}
          <strong className="wt__figure">{coupon.discount}</strong>
          {card ? <span className="wt__benefit">{benefitLabel(coupon)} {storeName}</span>
            : <span className="wt__benefit" data-long={storeName.length > 14 || undefined}>{logo(coupon)}{benefitLabel(coupon)} من {storeName}</span>}
        </>}
      </div>
      <div className="wt__stub">
        <div className="wt__inside" data-hidden={phase === "covered" || undefined}>
          <strong className="wt__name">{coupon ? "كود اليوم" : card ? "أكواد خصم لمتاجرك" : "أكواد خصم لمتاجرك المفضلة"}</strong>
          {!coupon && <>
            <div className="wt__stores" aria-hidden="true">{stores.slice(0, 5).map(logo)}</div>
            <button type="button" className="wt__copy wt__search" data-part="code" onClick={onSearch}><Search size={18} aria-hidden="true"/> ابحث عن متجرك</button>
          </>}
          {coupon && <>
            <div className="wt__code" data-part="code">
              <strong dir="ltr">{coupon.code}</strong>
              <a className="wt__copy" href={storeUrl} target="_blank" rel="noopener noreferrer sponsored" onClick={copy} aria-label={`نسخ الكود وفتح ${storeName} في تبويب جديد`}>{copied ? "تم النسخ" : "نسخ"}</a>
            </div>
            {(!card || copied || !terms.length) && <p className="wt__note" role="status" data-copied={copied || undefined}>{card ? "الصقه في المتجر عند الدفع" : copied ? "تم نسخ الكود، الصقه في خانة الخصم عند الدفع" : "اضغط نسخ وسنفتح لك المتجر في تبويب جديد"}</p>}
            {!(card && copied) && terms.length > 0 && <ul className="wt__terms" aria-label="شروط الاستخدام">{terms.map(line => <li key={line}><TermIcon line={line}/>{line}</li>)}</ul>}
          </>}
        </div>
      </div>
    </div>
    {phase !== "open" && <div className="wt__cover" data-part="cover">
      <p>{coupon ? "كود اليوم داخل التذكرة" : card ? <>قبل ما تدفع،<br/>شيّك على كوبونيا</> : "وفّر في طلبك الجاي"}</p>
      <button type="button" className="wt__cut" onClick={() => setPhase("ripping")}><Scissors size={card ? 18 : 20} aria-hidden="true"/> اقطعها الآن</button>
    </div>}
    {!card && <svg className="wt__string" width="400" height="640" viewBox="0 0 400 640" aria-hidden="true"><circle cx="200" cy="612" r="13" fill="#0f2f29"/><circle cx="200" cy="612" r="16" fill="none" stroke="#0d4e43" strokeWidth="6"/><path d="M200 0V470C200 510 191 556 196 612M200 0V470C201 510 210 556 204 612" fill="none" stroke="#e3efe9" strokeWidth="4" strokeLinecap="round"/></svg>}
    {!card && SCRAPS.map(i => <i key={i} className="wt__scrap" data-part={`scrap${i}`} aria-hidden="true" style={{ left: 40 + i * 45, width: 9 + i % 3 * 3, height: 7 + i % 2 * 4 }}/>)}
    <button type="button" className="wt__close" aria-label="إغلاق" onClick={onClose}><X size={22} aria-hidden="true"/></button>
  </div></div></div>;
}
