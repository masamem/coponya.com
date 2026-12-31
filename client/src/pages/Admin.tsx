import { isValidDiscount } from "@/lib/couponValue";
import { storePath } from "@/lib/storeSlug";
import { storeSeoDefaults, storeMetadata } from "@/lib/storeSeo";
/* سوق الضوء: readable RTL administration with explicit publish controls. */
import { uploadStoreLogo } from "@/lib/storeLogo";
import { StoreLogo } from "@/components/StoreLogo";
import { StoreOverview, StoreArticle } from "@/components/StoreProfile";
import { useState } from "react";
import { Link } from "wouter";
import { BackendError, backendConfigured, backendRequest, type StoreRecord, type CouponRecord } from "@/lib/backend";
import AdminSubscribers from "@/components/AdminSubscribers";
import { categories } from "@/lib/data";
import { useCatalog } from "@/contexts/CatalogContext";
const blankStore = { id: "", name: "", initial: "", tone: "olive", website_url: "", active: false, summary: "", about: "", products: "", shipping: "", payment: "", returns_policy: "", faq: "", logo_url: "", seo_title: "", meta_description: "", primary_keyword: "", supporting_keywords: "", long_tail_keywords: "", article_ideas: "" };
type Submission = { id: string; created_at: string; status: "new"|"reviewing"|"approved"|"rejected"; store_name: string; website_url: string; category: string; registration: string|null; contact_name: string; email: string; phone: string|null; offer_type: "code"|"deal"; code: string|null; offer: string; terms: string|null; expires_on: string|null; affiliate: "yes"|"no"|"unsure"; admin_notes: string|null };
const submissionStatus = { new: "جديد", reviewing: "قيد المراجعة", approved: "مقبول", rejected: "مرفوض" } as const;
type ContactMessage = { id: string; created_at: string; status: "new"|"read"|"replied"|"closed"; name: string; email: string; phone: string|null; subject: string; message: string };
const messageStatus = { new: "جديدة", read: "مقروءة", replied: "تم الرد", closed: "مغلقة" } as const;
const affiliateLabel = { yes: "نعم", no: "لا", unsure: "لا يعرف" } as const;
const blankCoupon = { id: "", store_id: "", title: "", description: "", discount: "10%", code: "" as string | null, category: categories[0][0], terms: "", expires_at: "", published: false, verified_at: null as string | null };
export default function Admin() {
  const { reload } = useCatalog();
  const [token, setToken] = useState("");
  const [stores, setStores] = useState<StoreRecord[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  /** Outbound /go clicks per store id over the last 30 days; null until the click migration is applied. */
  const [clicks, setClicks] = useState<Record<string, number> | null>(null);
  /** "فعال / غير فعال" answers per coupon id over the last 30 days; null when they can't be read. */
  const [votes, setVotes] = useState<Record<string, { worked: number; failed: number }> | null>(null);
  const [store, setStore] = useState(blankStore);
  const [coupon, setCoupon] = useState(blankCoupon);
  const [tab, setTab] = useState("stores");
  const [preview, setPreview] = useState(false);
  const profile = {name:store.name||"اسم المتجر",initial:store.initial,tone:store.tone,count:"",discount:"",websiteUrl:store.website_url,summary:store.summary,about:store.about,products:store.products,shipping:store.shipping,payment:store.payment,returnsPolicy:store.returns_policy,faq:store.faq,logoUrl:store.logo_url,seoTitle:store.seo_title,metaDescription:store.meta_description};
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function load(accessToken: string) {
    const [s,c,r,m] = await Promise.all([backendRequest<StoreRecord[]>("/rest/v1/stores?select=*&order=name", {token:accessToken}), backendRequest<CouponRecord[]>("/rest/v1/coupons?select=*&order=created_at.desc", {token:accessToken}), backendRequest<Submission[]>("/rest/v1/store_submissions?select=*&order=created_at.desc", {token:accessToken}).catch(() => [] as Submission[]), backendRequest<ContactMessage[]>("/rest/v1/contact_messages?select=*&order=created_at.desc", {token:accessToken}).catch(() => [] as ContactMessage[])]);
    setStores(s); setCoupons(c); setSubmissions(r); setMessages(m); reload();
    const stats = await backendRequest<{store_id:string; clicks:number}[]>("/rest/v1/rpc/outbound_click_stats", {method:"POST", body:{p_days:30}, token:accessToken}).catch(() => null);
    setClicks(stats ? Object.fromEntries(stats.map(x => [x.store_id, Number(x.clicks)])) : null);
    const answers = await backendRequest<{coupon_id:string; worked:number; failed:number}[]>("/rest/v1/rpc/coupon_vote_stats", {method:"POST", body:{p_days:30}, token:accessToken}).catch(() => null);
    setVotes(answers ? Object.fromEntries(answers.map(x => [x.coupon_id, { worked: Number(x.worked), failed: Number(x.failed) }])) : null);
  }
  async function run(action: () => Promise<void>) { setBusy(true); setNotice(""); try { await action(); } catch(e) { if(e instanceof BackendError && e.status === 401) { setToken(""); setStores([]); setCoupons([]); } setNotice(e instanceof Error ? e.message : "تعذر تنفيذ الإجراء."); } finally { setBusy(false); } }
  return <section className="catalog-page container admin-page" dir="rtl">
    <Link href="/" className="text-link">العودة إلى كوبونيا</Link>
    <div className="page-heading"><span className="eyebrow">إدارة المحتوى</span><h1>لوحة إدارة كوبونيا</h1><p>أضف المتاجر والكوبونات، وراجع التفاصيل قبل نشرها.</p></div>
    {!backendConfigured ? <div className="content-panel"><h2>ربط قاعدة البيانات قيد الإعداد</h2><p>اللوحة جاهزة للربط. يلزم إعداد مشروع Supabase وحساب المدير لتفعيل الحفظ والنشر.</p></div> : !token ? <form className="content-panel support-form" onSubmit={e => {e.preventDefault(); const f = new FormData(e.currentTarget); const email=String(f.get("email")); const password=String(f.get("password")); e.currentTarget.reset(); void run(async()=>{
      const session = await backendRequest<{access_token:string; user:{id:string}}>("/auth/v1/token?grant_type=password", {method:"POST",body:{email,password}});
      try {
        const membership = await backendRequest<{user_id:string}[]>(`/rest/v1/admin_users?select=user_id&user_id=eq.${encodeURIComponent(session.user.id)}`,{token:session.access_token});
        if (!membership.length) throw new Error("هذا الحساب غير مخوّل لإدارة الموقع.");
        await load(session.access_token); setToken(session.access_token);
      } catch(error) { await backendRequest("/auth/v1/logout",{method:"POST",token:session.access_token}).catch(()=>{}); throw error; }
    });}}><h2>تسجيل دخول الإدارة</h2><label>البريد الإلكتروني<input name="email" type="email" dir="ltr" required autoComplete="username" /></label><label>كلمة المرور<input name="password" type="password" required autoComplete="current-password" /></label><button disabled={busy} className="button button--primary">{busy?"جارٍ الدخول…":"تسجيل الدخول"}</button><p>الجلسة مؤقتة في هذه الصفحة؛ بعد إعادة تحميلها يلزم تسجيل الدخول مجدداً.</p></form> : <>
      <div className="admin-toolbar"><button className="button button--outline" disabled={busy} aria-pressed={tab==="stores"} onClick={()=>setTab("stores")}>المتاجر ({stores.length})</button><button className="button button--outline" disabled={busy} aria-pressed={tab==="coupons"} onClick={()=>setTab("coupons")}>الكوبونات ({coupons.length})</button><button className="button button--outline" disabled={busy} aria-pressed={tab==="requests"} onClick={()=>setTab("requests")}>طلبات المتاجر ({submissions.filter(r=>r.status==="new").length} جديد)</button><button className="button button--outline" disabled={busy} aria-pressed={tab==="messages"} onClick={()=>setTab("messages")}>الرسائل ({messages.filter(x=>x.status==="new").length} جديدة)</button><button className="button button--outline" disabled={busy} aria-pressed={tab==="subscribers"} onClick={()=>setTab("subscribers")}>مشتركو النشرة</button><button disabled={busy} className="button button--outline" onClick={()=>void run(async()=>{try { await backendRequest("/auth/v1/logout",{method:"POST",token}); } finally { setToken("");setStores([]);setCoupons([]); }})}>تسجيل الخروج</button></div>
      <div className="admin-layout">
      {tab==="subscribers" ? <AdminSubscribers token={token}/> : tab==="messages" ? <div className="admin-list admin-requests">{!messages.length&&<p>لا توجد رسائل بعد.</p>}{messages.map(m=><article className="content-panel admin-request" key={m.id}>
        <div className="admin-request__head"><h2>{m.subject}</h2><span className={`admin-status admin-status--${m.status==="new"?"new":m.status==="closed"?"rejected":m.status==="replied"?"approved":"reviewing"}`}>{messageStatus[m.status]}</span></div>
        <p>{m.name} · <a href={`mailto:${m.email}?subject=${encodeURIComponent("رد كوبونيا: "+m.subject)}`} dir="ltr">{m.email}</a>{m.phone&&<> · <a href={`tel:${m.phone}`} dir="ltr">{m.phone}</a></>} · {new Date(m.created_at).toLocaleDateString("ar-SA-u-ca-gregory")}</p>
        <p className="admin-message-body">{m.message}</p>
        <div className="admin-request__actions"><label>الحالة<select value={m.status} disabled={busy} onChange={e=>{const status=e.target.value as ContactMessage["status"]; void run(async()=>{await backendRequest(`/rest/v1/contact_messages?id=eq.${m.id}`,{method:"PATCH",token,body:{status}}); setMessages(list=>list.map(x=>x.id===m.id?{...x,status}:x)); setNotice("تم تحديث حالة الرسالة.");});}}>{Object.entries(messageStatus).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>
      </article>)}</div> : tab==="requests" ? <div className="admin-list admin-requests">{!submissions.length&&<p>لا توجد طلبات بعد.</p>}{submissions.map(r=><article className="content-panel admin-request" key={r.id}>
        <div className="admin-request__head"><h2>{r.store_name}</h2><span className={`admin-status admin-status--${r.status}`}>{submissionStatus[r.status]}</span></div>
        <p><a href={r.website_url} target="_blank" rel="noopener noreferrer nofollow" dir="ltr">{r.website_url}</a> · {r.category}{r.registration?` · سجل/توثيق: ${r.registration}`:""}</p>
        <p>{r.contact_name} · <a href={`mailto:${r.email}`} dir="ltr">{r.email}</a>{r.phone&&<> · <a href={`tel:${r.phone}`} dir="ltr">{r.phone}</a></>}</p>
        <p><strong>{r.offer_type==="code"?<>كود <span dir="ltr">{r.code}</span></>:"عرض بدون كود"}:</strong> {r.offer}{r.expires_on?` · ينتهي ${r.expires_on}`:""}</p>
        {r.terms&&<p>الشروط: {r.terms}</p>}
        <p>برنامج عمولة: {affiliateLabel[r.affiliate]} · وصل {new Date(r.created_at).toLocaleDateString("ar-SA-u-ca-gregory")}</p>
        <div className="admin-request__actions">
          <label>الحالة<select value={r.status} disabled={busy} onChange={e=>{const status=e.target.value as Submission["status"]; void run(async()=>{await backendRequest(`/rest/v1/store_submissions?id=eq.${r.id}`,{method:"PATCH",token,body:{status}}); setSubmissions(list=>list.map(x=>x.id===r.id?{...x,status}:x)); setNotice("تم تحديث حالة الطلب.");});}}>{Object.entries(submissionStatus).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
          <button className="button button--outline" type="button" onClick={()=>{setStore({...blankStore,name:r.store_name,website_url:r.website_url}); setTab("stores");}}>إنشاء متجر من الطلب</button>
        </div>
      </article>)}</div> : tab==="stores" ? <>
        <form className="content-panel support-form" onSubmit={e=>{e.preventDefault();void run(async()=>{ const {id,...body}=store; body.initial = Array.from(body.name.trim()).slice(0,2).join("") || "م"; const url = new URL(body.website_url); if(url.protocol!=="https:" || url.username || url.password) throw new Error("استخدم رابط متجر آمن يبدأ بـ https:// بدون بيانات دخول."); if(body.logo_url) { const logo = new URL(body.logo_url); if(logo.protocol!=="https:" || logo.username || logo.password) throw new Error("استخدم رابط شعار يبدأ بـ https:// بدون بيانات دخول."); } await backendRequest(`/rest/v1/stores${id?`?id=eq.${id}`:""}`,{method:id?"PATCH":"POST",token,body});setStore(blankStore);await load(token);setNotice("تم حفظ المتجر.");});}}>
          <h2>{store.id?"تعديل المتجر":"متجر جديد"}</h2>
          <label>اسم المتجر<input value={store.name} required maxLength={120} onChange={e=>setStore({...store,name:e.target.value})}/></label>
          <div className="store-logo-upload">
            <StoreLogo initial={Array.from(store.name.trim()).slice(0,2).join("")||"م"} tone={store.tone} logoUrl={store.logo_url} className="store-profile-logo"/>
            <label>شعار المتجر<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void run(async()=>{const logoUrl=await uploadStoreLogo(file,token);setStore(s=>({...s,logo_url:logoUrl}));setNotice("تم رفع الشعار. اضغط حفظ المتجر لاعتماده.");});}}/><small>PNG أو JPG أو WebP، حتى 2 ميجابايت. يُرفع الشعار ثم يُعتمد عند حفظ المتجر.</small></label>
            {store.logo_url&&<button type="button" disabled={busy} className="text-link" onClick={()=>setStore({...store,logo_url:""})}>إزالة الشعار من المتجر</button>}
          </div>
          <label>رابط المتجر<input value={store.website_url} type="url" dir="ltr" required pattern="https://.*" onChange={e=>setStore({...store,website_url:e.target.value})}/></label>
          <label>لون البطاقة<select value={store.tone} onChange={e=>setStore({...store,tone:e.target.value})}>{["olive","apricot","ink","mint","sand"].map(t=><option key={t}>{t}</option>)}</select></label>
          <fieldset className="store-editor"><legend>الصفحة التعريفية للمتجر</legend>
            <p>أضف معلومات مؤكدة من المتجر. الحقول الفارغة لا تظهر للزوار. افصل الفقرات بسطر فارغ.</p>
            <label>أو رابط شعار موجود (اختياري)<input type="url" dir="ltr" pattern="https://.*" maxLength={2048} value={store.logo_url} onChange={e=>setStore({...store,logo_url:e.target.value})}/></label>
            <label>نبذة مختصرة<textarea rows={3} maxLength={300} value={store.summary} onChange={e=>setStore({...store,summary:e.target.value})}/><small>{store.summary.length}/300</small></label>
            {([['about','نبذة عن المتجر'],['products','المنتجات والأقسام'],['shipping','الشحن والتوصيل'],['payment','طرق الدفع'],['returns_policy','الاستبدال والاسترجاع'],['faq','الأسئلة الشائعة']] as const).map(([key,label])=><label key={key}>{label}<textarea rows={key==='about'?6:4} maxLength={key==='about'?12000:4000} value={store[key]} onChange={e=>setStore({...store,[key]:e.target.value})}/>{key!=='faq'&&<small>تنسيق اختياري: ### عنوان فرعي، - نقطة، 1. خطوة، **خط عريض**، [نص](/stores/noon) رابط، وجدول بأسطر تبدأ بـ |</small>}{key==='faq'&&<small>اكتب السؤال في أول سطر والإجابة تحته. افصل كل سؤال وإجابته عن التالي بسطر فارغ.</small>}</label>)}
            <button type="button" className="button button--outline" aria-expanded={preview} onClick={()=>setPreview(!preview)}>{preview?"إغلاق المعاينة":"معاينة المحتوى قبل النشر"}</button>
            {preview&&<div className="store-editor-preview"><StoreOverview store={profile} couponCount={coupons.filter(c=>c.store_id===store.id&&c.published).length}/><StoreArticle store={profile}/></div>}
            {store.name&&<Link className="text-link" href={storePath(store.name)} target="_blank">عرض صفحة المتجر بعد الحفظ</Link>}
          </fieldset>
          <fieldset className="store-editor"><legend>تحسين ظهور المتجر في البحث</legend>
            <p>الكلمات المفتاحية خطة تحريرية، ولا تُضاف كحشو إلى الصفحة. أضف معلومات مؤكدة في وصف المتجر والأسئلة الشائعة أعلاه.</p>
            <button type="button" className="button button--outline" disabled={!store.name.trim()} onClick={()=>{
              const defaults=storeSeoDefaults(store.name.trim());
              setStore(current=>({...current,
                seo_title:current.seo_title||defaults.seoTitle,meta_description:current.meta_description||defaults.metaDescription,
                primary_keyword:current.primary_keyword||defaults.primaryKeyword,supporting_keywords:current.supporting_keywords||defaults.supportingKeywords,
                long_tail_keywords:current.long_tail_keywords||defaults.longTailKeywords,article_ideas:current.article_ideas||defaults.articleIdeas,
                about:current.about||defaults.about,faq:current.faq||defaults.faq}));
            }}>تعبئة الحقول الفارغة بمقترحات أولية</button>
            <label>الكلمة المفتاحية الرئيسية<input maxLength={160} value={store.primary_keyword} onChange={e=>setStore({...store,primary_keyword:e.target.value})}/></label>
            {([['supporting_keywords','الكلمات المساندة'],['long_tail_keywords','عبارات البحث الطويلة'],['article_ideas','اقتراحات مقالات']] as const).map(([key,label])=><label key={key}>{label}<textarea rows={3} maxLength={4000} value={store[key]} onChange={e=>setStore({...store,[key]:e.target.value})}/><small>عبارة واحدة في كل سطر. المقترحات تحتاج مراجعة وليست بيانات حجم بحث.</small></label>)}
            <label>SEO title<input maxLength={120} value={store.seo_title} placeholder={storeSeoDefaults(store.name||'المتجر').seoTitle} onChange={e=>setStore({...store,seo_title:e.target.value})}/><small>{store.seo_title.length}/120 — استهدف عنواناً واضحاً ومختصراً.</small></label>
            <label>Meta description<textarea rows={3} maxLength={300} value={store.meta_description} onChange={e=>setStore({...store,meta_description:e.target.value})}/><small>{store.meta_description.length}/300 — اكتب وصفاً طبيعياً دون وعود بخصم غير مؤكد.</small></label>
            <div className="seo-preview" aria-label="معاينة نتيجة البحث"><small>معاينة تقريبية — قد يغيّر محرك البحث النص</small><p dir="ltr">coponya.com{storePath(store.name)}</p><h3>{storeMetadata(profile).title}</h3><p>{storeMetadata(profile).description}</p></div>
          </fieldset>
          <label className="admin-checkbox"><input type="checkbox" checked={store.active} onChange={e=>setStore({...store,active:e.target.checked})}/>إظهار المتجر للزوار</label>
          <button disabled={busy} className="button button--primary">حفظ المتجر</button><button type="button" disabled={busy} className="text-link" onClick={()=>setStore(blankStore)}>إلغاء التعديل</button>
        </form>
        <div className="admin-list">{!stores.length&&<p>لا توجد متاجر بعد. أضف أول متجر.</p>}{stores.map(s=><article className="content-panel" key={s.id}><h2>{s.name}</h2><p>{s.active?"ظاهر للزوار":"مخفي"}{clicks&&<> · {clicks[s.id]??0} ضغطة للمتجر آخر 30 يوم</>}</p><button disabled={busy} className="button button--outline" onClick={()=>setStore({...blankStore,...s,summary:s.summary||"",about:s.about||"",products:s.products||"",shipping:s.shipping||"",payment:s.payment||"",returns_policy:s.returns_policy||"",faq:s.faq||"",logo_url:s.logo_url||"",seo_title:s.seo_title||"",meta_description:s.meta_description||"",primary_keyword:s.primary_keyword||"",supporting_keywords:s.supporting_keywords||"",long_tail_keywords:s.long_tail_keywords||"",article_ideas:s.article_ideas||""})}>تعديل</button></article>)}</div>
      </> : <>
        <form className="content-panel support-form" onSubmit={e=>{e.preventDefault();void run(async()=>{const {id,...values}=coupon;if(!stores.some(s=>s.id===values.store_id)) throw new Error("اختر متجراً أولاً."); const discount=values.discount.trim(); if(!isValidDiscount(discount)) throw new Error("أدخل الخصم كنسبة مثل 20% أو مبلغاً مثل 10 ريال، أو اتركه فارغاً لعرض بدون رقم."); const body={...values,discount,code:values.code?.trim()||null,expires_at:values.expires_at||null}; await backendRequest(`/rest/v1/coupons${id?`?id=eq.${id}`:""}`,{method:id?"PATCH":"POST",token,body});setCoupon(blankCoupon);await load(token);setNotice("تم حفظ الكوبون.");});}}>
          <h2>{coupon.id?"تعديل الكوبون":"كوبون جديد"}</h2>
          <label>المتجر<select required value={coupon.store_id} onChange={e=>setCoupon({...coupon,store_id:e.target.value})}><option value="">اختر المتجر</option>{stores.map(s=><option key={s.id} value={s.id}>{s.name}{s.active?"":" (مخفي)"}</option>)}</select></label>
          <label>العنوان<input required maxLength={160} value={coupon.title} onChange={e=>setCoupon({...coupon,title:e.target.value})}/></label>
          <label>وصف العرض<textarea rows={3} maxLength={2000} value={coupon.description} onChange={e=>setCoupon({...coupon,description:e.target.value})}/></label>
          <label>كود الخصم — اتركه فارغاً لعرض بدون كود<input maxLength={80} pattern="\S+" dir="ltr" value={coupon.code||""} onChange={e=>setCoupon({...coupon,code:e.target.value})}/></label>
          <label>الخصم — مثال 20% أو 10 ريال (اختياري)<input dir="auto" value={coupon.discount} onChange={e=>setCoupon({...coupon,discount:e.target.value})}/></label>
          <label>التصنيف<select value={coupon.category} onChange={e=>setCoupon({...coupon,category:e.target.value})}>{categories.map(c=><option key={c[0]}>{c[0]}</option>)}</select></label>
          <label>الشروط والاستثناءات<textarea required rows={4} maxLength={3000} value={coupon.terms} onChange={e=>setCoupon({...coupon,terms:e.target.value})}/></label>
          <label>تاريخ الانتهاء — اختياري<input type="date" value={coupon.expires_at} onChange={e=>setCoupon({...coupon,expires_at:e.target.value})}/></label>
          <label className="admin-checkbox"><input type="checkbox" checked={!!coupon.verified_at} onChange={e=>setCoupon({...coupon,verified_at:e.target.checked?new Date().toISOString():null})}/>راجعت الكود وشروطه فعلياً</label>
          <label className="admin-checkbox"><input type="checkbox" checked={coupon.published} onChange={e=>setCoupon({...coupon,published:e.target.checked})}/>نشر الكوبون للزوار</label>
          <p>الكوبون المنتهي أو التابع لمتجر مخفي لا يظهر للزوار.</p>
          <button disabled={busy||!stores.length} className="button button--primary">حفظ الكوبون</button><button type="button" className="text-link" onClick={()=>setCoupon(blankCoupon)}>إلغاء التعديل</button>
        </form>
        <div className="admin-list">{!coupons.length&&<p>لا توجد كوبونات بعد.</p>}{coupons.map(c=><article className="content-panel" key={c.id}><h2>{c.title}</h2><p>{stores.find(s=>s.id===c.store_id)?.name} · {c.published?"محدد للنشر":"مسودة"}</p><p dir="auto">{c.code||"بدون كود"} · {c.discount||"بدون رقم"}</p>{votes&&<p>تقييم الزوار آخر 30 يوم: {votes[c.id]?.worked??0} فعال · {votes[c.id]?.failed??0} غير فعال</p>}<button className="button button--outline" onClick={()=>setCoupon({...c,expires_at:c.expires_at||""})}>تعديل</button></article>)}</div>
      </>}
      </div>
    </>}
    {notice&&<p className="admin-notice" role="status">{notice}</p>}
  </section>;
}
