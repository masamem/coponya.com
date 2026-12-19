import { useEffect, useState } from "react";
import { backendRequest, type CouponRecord, type StoreRecord } from "@/lib/backend";
import { subscribersCsv } from "@/lib/newsletter";

type CouponStat = { coupon_id: string; store_id: string; clicks: number };
type StoreStat = { store_id: string; clicks: number };
const periods = [7, 30, 90] as const;

/** "الأكثر نقراً": clicks through /go (outbound_clicks) per coupon and per store, admin only. */
export function AdminClickReport({ token, stores, coupons }: { token: string; stores: StoreRecord[]; coupons: CouponRecord[] }) {
  const [days, setDays] = useState<(typeof periods)[number]>(30);
  const [data, setData] = useState<{ coupons: CouponStat[]; stores: StoreStat[] } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true; setData(null); setError("");
    Promise.all([
      backendRequest<CouponStat[]>("/rest/v1/rpc/outbound_coupon_stats", { method: "POST", body: { p_days: days }, token }),
      backendRequest<StoreStat[]>("/rest/v1/rpc/outbound_click_stats", { method: "POST", body: { p_days: days }, token }),
    ]).then(([c, s]) => { if (live) setData({ coupons: c.map(x => ({ ...x, clicks: Number(x.clicks) })), stores: s.map(x => ({ ...x, clicks: Number(x.clicks) })).sort((a, b) => b.clicks - a.clicks) }); })
      .catch(e => { if (live) setError(e instanceof Error ? e.message : "تعذر تحميل الإحصاءات."); });
    return () => { live = false; };
  }, [days, token]);
  const storeName = (id: string) => stores.find(s => s.id === id)?.name || "متجر محذوف";
  const couponTitle = (id: string) => coupons.find(c => c.id === id)?.title || "كوبون محذوف";
  const total = data?.stores.reduce((n, s) => n + s.clicks, 0) ?? 0;
  return <div className="admin-list admin-report">
    <div className="content-panel">
      <h2>الأكثر نقراً</h2>
      <p>كل ضغطة "عرض الكوبون" أو "زيارة المتجر" تمر عبر رابط كوبونيا قبل المتجر، فنعدّها هنا (بدون الزواحف وروابط المعاينة). للزيارات وعدد الزوار والدول افتح لوحة Vercel Analytics.</p>
      <div className="admin-report__periods" role="group" aria-label="الفترة">{periods.map(p => <button key={p} type="button" className="button button--outline" aria-pressed={days === p} onClick={() => setDays(p)}>آخر {p} يوم</button>)}</div>
      {error ? <p role="alert">{error}</p> : !data ? <p>جارٍ التحميل…</p> : <p><strong>{total}</strong> ضغطة إلى المتاجر في آخر {days} يوم.</p>}
    </div>
    {data && <>
      <section className="content-panel"><h3>أكثر الكوبونات نقراً</h3>{!data.coupons.length ? <p>لا توجد ضغطات على كوبونات في هذه الفترة.</p> :
        <ol className="admin-report__list">{data.coupons.slice(0, 25).map((c, i) => <li key={c.coupon_id}><span className="admin-report__rank">{i + 1}</span><span className="admin-report__name">{couponTitle(c.coupon_id)}<small>{storeName(c.store_id)}</small></span><strong>{c.clicks}</strong></li>)}</ol>}</section>
      <section className="content-panel"><h3>أكثر المتاجر نقراً</h3>{!data.stores.length ? <p>لا توجد ضغطات في هذه الفترة.</p> :
        <ol className="admin-report__list">{data.stores.slice(0, 25).map((s, i) => <li key={s.store_id}><span className="admin-report__rank">{i + 1}</span><span className="admin-report__name">{storeName(s.store_id)}</span><strong>{s.clicks}</strong></li>)}</ol>}</section>
    </>}
  </div>;
}

type Subscriber = { id: string; email: string; status: "active" | "unsubscribed"; source: string; created_at: string };

/** Newsletter list: count, export to CSV (for Resend or a spreadsheet), and manual unsubscribe. */
export function AdminSubscribers({ token }: { token: string }) {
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
      <p>اشترك {new Date(s.created_at).toLocaleDateString("ar-SA-u-ca-gregory")} · من {s.source === "footer" ? "أسفل الموقع" : s.source}</p>
      {s.status === "active" && <button type="button" className="button button--outline" disabled={busy} onClick={() => void unsubscribe(s)}>إلغاء اشتراكه</button>}
    </article>)}
  </div>;
}
