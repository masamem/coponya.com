import type { Coupon, Store } from "./catalog";
import { benefitLabel, discountRank } from "./couponValue";

/** Arabic part of "Latin - عربي" store names, else the whole name. */
export function arabicStoreName(name: string): string {
  return name.split(" - ").map(p => p.trim()).find(p => /[؀-ۿ]/.test(p)) || name;
}

/** Shows only the first two characters, so the full code is still reached through Coponya's link. */
export function maskCode(code: string | null | undefined): string {
  const clean = (code || "").trim();
  if (!clean) return "";
  return clean.slice(0, Math.min(2, Math.max(1, clean.length - 2))) + "•••";
}

/** The store's best coupon by discount, preferring ones with a code. */
export function bestCoupon(coupons: Coupon[]): Coupon | undefined {
  return [...coupons].sort((a, b) => Number(!!b.code) - Number(!!a.code) || discountRank(b.discount) - discountRank(a.discount))[0];
}

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** 1200x630 coupon-ticket picture in Coponya colors, as SVG text for resvg to draw. */
export function storeImageSvg(store: Pick<Store, "name" | "initial">, coupon: (Pick<Coupon, "code" | "discount"> & Partial<Pick<Coupon, "title" | "description">>) | undefined, logo: string | null): string {
  const name = arabicStoreName(store.name);
  // The full code is shown (the owner's choice, 2026-12-16); long codes get a smaller size to fit the ticket.
  const masked = (coupon?.code || "").trim();
  // The LTR isolate keeps "15%" in its usual order when resvg orders the right-to-left line.
  const label = benefitLabel({ title: coupon?.title || "", description: coupon?.description });
  const discount = coupon?.discount ? `${label} \u2066${coupon.discount}\u2069` : "عروض حصرية";
  const big = masked || "بدون كود";
  const bigSize = masked ? Math.max(48, Math.min(120, Math.floor(620 / (masked.length * 0.78)))) : 88;
  const logoBlock = logo
    ? `<image href="${logo}" x="480" y="62" width="240" height="130" preserveAspectRatio="xMidYMid meet"/>`
    : `<text x="600" y="152" text-anchor="middle" font-family="Alexandria" font-weight="800" font-size="72" fill="#146b5b">${esc(store.initial || name.slice(0, 1))}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f3f7f5"/>
  <rect x="28" y="28" width="1144" height="574" rx="36" fill="#ffffff" stroke="#146b5b" stroke-width="4" stroke-dasharray="14 10"/>
  <rect x="460" y="50" width="280" height="154" rx="24" fill="#ffffff" stroke="#e3ebe7" stroke-width="2"/>
  ${logoBlock}
  <rect x="110" y="236" width="980" height="250" rx="30" fill="#146b5b"/>
  <circle cx="110" cy="361" r="30" fill="#ffffff"/>
  <circle cx="1090" cy="361" r="30" fill="#ffffff"/>
  <rect x="146" y="254" width="908" height="214" rx="20" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="3" stroke-dasharray="10 8"/>
  <rect x="770" y="278" width="250" height="64" rx="32" fill="#f5a03a"/>
  <text x="895" y="322" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="800" font-size="32" fill="#3a2200">كود الخصم</text>
  <circle cx="742" cy="311" r="14" fill="#ffffff"/>
  <path d="M735 311 l5 5 l9 -10" fill="none" stroke="#146b5b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="718" y="322" text-anchor="end" direction="rtl" font-family="Alexandria" font-weight="500" font-size="28" fill="#ffffff">فعّال</text>
  <rect x="180" y="278" width="${label === "خصم" ? 230 : 330}" height="64" rx="32" fill="#ffffff" fill-opacity="0.14"/>
  <text x="${label === "خصم" ? 295 : 345}" y="322" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="800" font-size="32" fill="#ffffff">${esc(discount)}</text>
  <text x="600" y="${masked ? 448 : 440}" text-anchor="middle" font-family="Alexandria" font-weight="800" font-size="${bigSize}" fill="#ffffff" letter-spacing="6">${esc(big)}</text>
  <text x="600" y="552" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="800" font-size="40" fill="#173832">كود خصم ${esc(name)}</text>
  <text x="600" y="590" text-anchor="middle" font-family="Alexandria" font-weight="500" font-size="22" fill="#5f746d">coponya.com</text>
</svg>`;
}
