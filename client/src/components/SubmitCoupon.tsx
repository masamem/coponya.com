import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { backendConfigured, backendRequest } from "@/lib/backend";
import { buildStoreSubmission, type StoreSubmissionInput } from "@/lib/storeSubmission";

/* "أضف متجرك": merchants send their store and first offer; requests are saved for admin review. */
export default function SubmitCoupon() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(form: HTMLFormElement) {
    setError("");
    const data = new FormData(form);
    if (String(data.get("cp_hp_9f3") || "")) { setState("sent"); return; } // spam trap
    const raw = Object.fromEntries(Array.from(data.entries()).map(([k, v]) => [k, String(v)])) as unknown as StoreSubmissionInput;
    const result = buildStoreSubmission(raw);
    if (!result.ok) { setError(result.error); return; }
    if (!backendConfigured) { setError("استقبال الطلبات غير متاح حالياً. راسلنا على hello@coponya.com."); return; }
    setState("sending");
    try {
      await backendRequest("/rest/v1/store_submissions", { method: "POST", body: result.value, prefer: "return=minimal" });
      form.reset(); setState("sent");
    } catch {
      setState("idle");
      setError("تعذر إرسال الطلب الآن. حاول مرة أخرى أو راسلنا على hello@coponya.com.");
    }
  }

  return (
    <div className="content-panel legal-content legal-content--about contact-panel">
      <h1 className="legal-title">أضف متجرك</h1>
      {state === "sent" ? (
          <div className="submission-success" role="status">
            <CheckCircle2 size={44} />
            <h2>وصلنا طلبك، شكراً لك</h2>
            <p>سيراجع فريق كوبونيا بيانات متجرك وعرضك، ونتواصل معك على البريد أو الجوال الذي أرسلته.</p>
            <button className="button button--outline" type="button" onClick={() => setState("idle")}>إرسال طلب آخر</button>
          </div>
      ) : (
          <form className="support-form submission-form contact-form" onSubmit={e => { e.preventDefault(); void submit(e.currentTarget); }}>
            <input className="submission-trap" name="cp_hp_9f3" tabIndex={-1} autoComplete="one-time-code" data-lpignore="true" data-1p-ignore="true" aria-hidden="true" />
            <label className="contact-field"><span>رابط المتجر</span>
              <input name="website_url" type="text" inputMode="url" required maxLength={200} />
            </label>
            <label className="contact-field"><span>الاسم</span>
              <input name="contact_name" autoComplete="name" required minLength={2} maxLength={80} />
            </label>
            <label className="contact-field"><span>البريد الإلكتروني</span>
              <input name="email" type="email" autoComplete="email" required maxLength={120} />
            </label>
            <label className="contact-field"><span>رقم الجوال <small>(اختياري)</small></span>
              <input name="phone" type="tel" autoComplete="tel" maxLength={20} />
            </label>
            <label className="contact-field"><span>العرض أو كود الخصم</span>
              <textarea name="offer" placeholder="مثال: كود SAVE20 خصم 20% على الطلب الأول" rows={4} required minLength={3} maxLength={700} />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button--primary contact-submit" type="submit" disabled={state === "sending"}>
              {state === "sending" ? "جارٍ الإرسال…" : "إرسال الطلب"}
            </button>
          </form>
      )}
    </div>
  );
}
