import { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { normalizeNewsletterEmail, subscribeToNewsletter } from "@/lib/newsletter";
import "./NewsletterSignup.css";

/** Mobile-first newsletter box: one email field and one button. */
export default function NewsletterSignup({ source = "footer" }: { source?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  async function submit(form: HTMLFormElement) {
    setError("");
    const data = new FormData(form);
    if (String(data.get("nl_hp") || "").trim()) { setState("done"); return; } // spam trap
    const email = normalizeNewsletterEmail(data.get("email"));
    if (!email) { setError("أدخل بريداً إلكترونياً صحيحاً."); return; }
    setState("sending");
    try { await subscribeToNewsletter(email, source); form.reset(); setState("done"); }
    catch { setState("idle"); setError("تعذر الاشتراك الآن. حاول مرة أخرى بعد قليل."); }
  }
  return <section className="nl-signup" aria-labelledby={`nl-title-${source}`} dir="rtl">
    <div className="nl-signup__icon" aria-hidden="true"><Mail size={22} /></div>
    <div className="nl-signup__body">
      <h2 id={`nl-title-${source}`}>أحدث الكوبونات في بريدك</h2>
      {state === "done" ? <p className="nl-signup__done" role="status"><CheckCircle2 size={18} aria-hidden="true" /> تم اشتراكك، شكراً لك! ستصلك أفضل الأكواد أولاً بأول.</p> : <>
        <p>اشترك مجاناً لتصلك أقوى الأكواد والعروض الجديدة. يمكنك إلغاء الاشتراك في أي وقت.</p>
        <form className="nl-signup__form" noValidate onSubmit={e => { e.preventDefault(); void submit(e.currentTarget); }}>
          <input className="nl-signup__trap" name="nl_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <input name="email" type="email" inputMode="email" dir="ltr" autoComplete="email" required maxLength={120} placeholder="name@example.com" aria-label="بريدك الإلكتروني" aria-invalid={!!error} aria-describedby={error ? `nl-error-${source}` : undefined} />
          <button type="submit" className="nl-signup__button" disabled={state === "sending"}>{state === "sending" ? "جارٍ الاشتراك…" : "اشترك"}</button>
        </form>
        {error && <p className="nl-signup__error" id={`nl-error-${source}`} role="alert">{error}</p>}
      </>}
    </div>
  </section>;
}
