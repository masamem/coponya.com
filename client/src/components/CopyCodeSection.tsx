import { Check, Copy, Store } from "lucide-react";
import { Link } from "wouter";
import type { ReactNode } from "react";
import "./CopyCodeSection.css";

/** The word in the drawing is the site's own name, not a working code, and the sums are marked «مثال», so it can't be read as an offer.
    The phone shows a general store on purpose: no real store's name or logo. */
const SAMPLE_CODE = "COPONYA";

function Riyal({ children }: { children: ReactNode }) {
  return <b className="riyal-amount" dir="ltr"><i className="riyal-symbol" />{children}</b>;
}

/** One digit of the saved amount: a strip of digits that rolls up and stops on its last one. */
function Reel({ digits }: { digits: string }) {
  return <span className="ccs__reel"><span>{[...digits].map((digit, index) => <i key={index}>{digit}</i>)}</span></span>;
}

/** Home page section that explains the site in one look: show the coupon, copy the code, see what was saved.
    The picture is drawn in HTML and moves with CSS only; the text beside it says the same, so it is hidden from screen readers. */
export default function CopyCodeSection() {
  return (
    <section className="section ccs" aria-labelledby="ccs-title">
      <div className="container ccs__grid">
        <h2 id="ccs-title">انسخ الكود ووفّر في ثوانٍ</h2>

        <div className="ccs__art" aria-hidden="true">
          <div className="ccs__stage">
            <div className="ccs__panel">
              <div className="ccs__phone">
                <div className="ccs__screen">
                  <span className="ccs__island" />
                  <img className="ccs__site" src="/brand/coponya-logo.svg?v=20261030-colors" alt="" loading="lazy" />
                  <span className="ccs__store"><Store /></span>
                  <strong>متجرك المفضل</strong>
                  {[0, 1, 2].map((row) => (
                    <span className="ccs__row" key={row}><i /><i /><b>عرض الكوبون</b></span>
                  ))}
                </div>
              </div>
              <img className="ccs__bag" src="/brand/banners/cards/bag-3d.webp" alt="" loading="lazy" />
            </div>

            <div className="ccs__card">
              <div className="ccs__step ccs__step--show">
                <span className="ccs__label">كود خصم جاهز لك</span>
                <span className="ccs__peek"><b dir="ltr">{SAMPLE_CODE[0]}</b><span>عرض الكوبون</span></span>
                <span className="ccs__tap" />
              </div>
              <div className="ccs__step ccs__step--copy">
                <span className="ccs__label">هذا هو الكود</span>
                <span className="ccs__code" dir="ltr">{SAMPLE_CODE}</span>
                <span className="ccs__copy">
                  <span className="ccs__copy-before"><Copy />نسخ</span>
                  <span className="ccs__copy-after"><Check />تم النسخ</span>
                </span>
              </div>
              <div className="ccs__step ccs__step--done">
                <span className="ccs__sample">مثال</span>
                <span className="ccs__line ccs__line--price"><span>السعر</span><Riyal>200</Riyal></span>
                <span className="ccs__line ccs__line--code"><span>كود الخصم</span><Riyal>-40</Riyal></span>
                <span className="ccs__saved">
                  <span>وفّرت</span>
                  <Riyal><Reel digits="01234" /><Reel digits="01234567890" /></Riyal>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="ccs__copytext">
          <p>اختر متجرك، انسخ الكود، والصقه عند الدفع.</p>
          <p>بدون تسجيل وبدون رسوم.</p>
          <Link className="button button--primary" href="/coupons">تصفح الكوبونات</Link>
        </div>
      </div>
    </section>
  );
}
