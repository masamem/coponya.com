import { Link } from "wouter";
import { Moon } from "lucide-react";
import TopOffers from "./TopOffers";
import type { Coupon } from "@/lib/catalog";
import { isRamadanOffer } from "@/lib/season";

const tips: [string, string][] = [
  ["اكتب قائمتك قبل الشهر", "حدّد احتياجات السفرة والمطبخ والضيافة أولاً، ثم ابحث عن كود لكل متجر تحتاجه."],
  ["قارن السعر النهائي", "احسب السعر بعد الخصم مع التوصيل والضريبة. أحياناً يكون الخصم الأقل هو الأوفر."],
  ["راجع موعد التوصيل", "يزيد الطلب في رمضان وقبل العيد، فاطلب مبكراً وتأكد من مدة التوصيل لدى المتجر."],
];
const questions: [string, string][] = [
  ["متى تنزل أكواد خصم رمضان؟", "يختلف الموعد من متجر إلى آخر. نضيف كل عرض هنا عند توفره لدينا، فارجع إلى الصفحة قبل الشراء."],
  ["كيف أستخدم كود خصم رمضان؟", "اضغط على عرض الكوبون وانسخ الكود، ثم الصقه في خانة الخصم لدى المتجر وتأكد من نزول السعر قبل الدفع."],
  ["لماذا لم يعمل الكود؟", "قد يشترط المتجر حداً أدنى للطلب أو يستثني منتجات معينة أو تكون مدة الكود انتهت. اقرأ الشروط المكتوبة مع الكوبون."],
];

/** Ramadan offers: live coupons that name Ramadan, then shopping tips and common questions. */
export default function RamadanPage({ onReveal }: { onReveal: (coupon: Coupon) => void }) {
  return (
    <div className="season-page">
      <TopOffers onReveal={onReveal} only={isRamadanOffer} intro="عروض وأكواد رمضان" empty={
        <div className="top-offers__empty">
          <Moon size={36} aria-hidden="true" />
          <h2>عروض رمضان قريباً</h2>
          <p>نضيف أكواد وعروض رمضان هنا فور توفرها من المتاجر.</p>
          <Link className="button button--primary" href="/deals">تصفح العروض المتاحة الآن</Link>
        </div>
      } />
      <section className="season-page__section" aria-labelledby="season-tips">
        <h2 id="season-tips">كيف توفّر في مشتريات رمضان؟</h2>
        <ul className="season-page__tips">
          {tips.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
        </ul>
      </section>
      <section className="season-page__section" aria-labelledby="season-faq">
        <h2 id="season-faq">أسئلة عن أكواد خصم رمضان</h2>
        <div className="faq-list">
          {questions.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>
    </div>
  );
}
