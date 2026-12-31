import { useEffect, useState } from "react";
import { backendRequest } from "@/lib/backend";
import { subscribersCsv } from "@/lib/newsletter";

type Subscriber = { id: string; email: string; status: "active" | "unsubscribed"; source: string; created_at: string };

/** Newsletter list: count, export to CSV (for Resend or a spreadsheet), and manual unsubscribe. */
export default function AdminSubscribers({ token }: { token: string }) {
  const [list, setList] = useState<Subscriber[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    backendRequest<Subscriber[]>("/rest/v1/newsletter_subscribers?select=id,email,status,source,created_at&order=created_at.desc", { token })
      .then(setList).catch(e => setError(e instanceof Error ? e.message : "تعذر تحميل المشتركين."));
  }, [token]);
  const active = list?.filter(s => s.status === "active") ?? [];
  const download = () => {
    const blob = new Blob(["\uFEFF" + subscribersCsv(active)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `coponya-subscribers-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };
  const unsubscribe = async (s: Subscriber) => {
    setBusy(true); setError("");
    try {
      const unsubscribed_at = new Date().toISOString();
      await backendRequest(`/rest/v1/newsletter_subscribers?id=eq.${s.id}`, { method: "PATCH", token, body: { status: "unsubscribed", unsubscribed_at }, prefer: "return=minimal" });
      setList(l => l?.map(x => x.id === s.id ? { ...x, status: "unsubscribed" } : x) ?? null);
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر التحديث."); } finally { setBusy(false); }
  };
  return <div className="admin-list">
    <div className="content-panel">
      <h2>مشتركو النشرة البريدية</h2>
      {error && <p role="alert">{error}</p>}
      {!list ? <p>جارٍ التحميل…</p> : <>
        <p><strong>{active.length}</strong> مشترك نشط{list.length > active.length ? ` · ${list.length - active.length} ألغوا الاشتراك` : ""}.</p>
        <button type="button" className="button button--primary" disabled={!active.length} onClick={download}>تنزيل قائمة المشتركين (CSV)</button>
      </>}
    </div>
    {list?.map(s => <article className="content-panel admin-request" key={s.id}>
      <div className="admin-request__head"><h2 dir="ltr">{s.email}</h2><span className={`admin-status admin-status--${s.status === "active" ? "approved" : "rejected"}`}>{s.status === "active" ? "نشط" : "ألغى الاشتراك"}</span></div>
      <p>اشترك {new Date(s.created_at).toLocaleDateString("ar-SA-u-ca-gregory")} · من {s.source === "home" ? "الصفحة الرئيسية" : s.source}</p>
      {s.status === "active" && <button type="button" className="button button--outline" disabled={busy} onClick={() => void unsubscribe(s)}>إلغاء اشتراكه</button>}
    </article>)}
  </div>;
}
