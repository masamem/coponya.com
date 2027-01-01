import { useState } from "react";
import { CheckCircle2, Heart } from "lucide-react";
import { Link } from "wouter";
import { normalizeNewsletterEmail, subscribeToNewsletter } from "@/lib/newsletter";
import EnvelopeCoupon from "./EnvelopeCoupon";
import "./NewsletterCard.css";

/** Email signup card above the home page footer, with the link to the saved coupons under it. */
export default function NewsletterCard() {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(form: HTMLFormElement) {
    setError("");
    const data = new FormData(form);
    if (String(data.get("nl_hp") || "").trim()) { setState("done"); return; } // spam trap
    const email = normalizeNewsletterEmail(data.get("email"));
    if (!email) {
      setError("أدخل بريداً إلكترونياً صحيحاً.");
      form.querySelector<HTMLInputElement>('input[name="email"]')?.focus();
      return;
    }
    setState("sending");
    try { await subscribeToNewsletter(email, "home"); setState("done"); }
    catch { setState("idle"); setError("تعذر الاشتراك الآن. حاول مرة أخرى بعد قليل."); }
  }

  return (
    <section className="nl-section" aria-labelledby="nl-title" data-nosnippet>
      <div className="container">
        <div className="nl-card">
          <div className="nl-card__main">
            <h2 id="nl-title">أقوى الأكواد تصلك على بريدك</h2>
            <p className="nl-card__lead">اشترك الآن ويصلك أول كود على بريدك.</p>
            {state === "done" ? (
              <p className="nl-card__done" role="status"><CheckCircle2 size={22} aria-hidden="true" /> تم اشتراكك، شكراً لك!</p>
            ) : (
              <form noValidate onSubmit={e => { e.preventDefault(); void submit(e.currentTarget); }}>
                <input className="nl-card__trap" name="nl_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <div className="nl-card__row">
                  <input name="email" type="email" inputMode="email" dir="ltr" autoComplete="email" required maxLength={120} placeholder="بريدك الإلكتروني" aria-label="بريدك الإلكتروني" aria-invalid={!!error} aria-describedby={error ? "nl-error" : undefined} />
                  <button type="submit" disabled={state === "sending"}>{state === "sending" ? "لحظة…" : "اشترك"}</button>
                </div>
                {error && <p className="nl-card__error" id="nl-error" role="alert">{error}</p>}
              </form>
            )}
            <p className="nl-card__note">مجاني، وتقدر تلغي الاشتراك في أي وقت. <span>باشتراكك توافق على <Link href="/privacy">سياسة الخصوصية</Link>.</span></p>
          </div>
          <div className="nl-card__stub"><EnvelopeCoupon /><strong>كود خصم داخل كل رسالة</strong></div>
        </div>
        <Link href="/favorites" className="nl-favorites"><Heart size={17} aria-hidden="true" /> كوبوناتك المحفوظة في المفضلة</Link>
      </div>
    </section>
  );
}
