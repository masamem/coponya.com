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

/** Largest font size, up to max, that keeps a line inside width; em is the font's average letter width. */
const fit = (text: string, width: number, max: number, em: number) => Math.min(max, Math.floor(width / (Math.max(1, text.length) * em)));

// resvg ignores direction="rtl", so an RTL isolate sets the order of lines that mix Arabic with figures or Latin.
const rtl = (text: string) => `\u2067${esc(text)}\u2069`;

/** 1200x630 two-part coupon ticket in Coponya colors (the owner's own sketch, 2026-12-27), as SVG text for resvg to draw. */
export function storeImageSvg(store: Pick<Store, "name" | "initial">, coupon: (Pick<Coupon, "code" | "discount"> & Partial<Pick<Coupon, "title" | "description">>) | undefined, logo: string | null): string {
  const name = arabicStoreName(store.name);
  // The full code is shown (the owner's choice, 2026-12-16); long codes get a smaller size to fit the ticket.
  const code = (coupon?.code || "").trim();
  const big = code || (coupon ? "بدون كود" : "قريباً");
  const bigSize = code ? fit(code, 610, 168, 0.86) : 110;
  const label = benefitLabel({ title: coupon?.title || "", description: coupon?.description });
  const percent = !!coupon?.discount.endsWith("%");
  // The LTR isolate keeps "15%" in its usual order inside the right-to-left line.
  const discount = !coupon?.discount ? "عروض حصرية" : percent ? `\u2066${coupon.discount}\u2069 ${label}` : `${label} ${coupon.discount}`;
  const short = label === "خصم" && percent;
  const pillWidth = short ? 360 : 400;
  const pillSize = short ? (coupon!.discount.length > 3 ? 50 : 56) : label === "خصم" ? 42 : 36;
  const footer = `${code ? "كود خصم" : "عروض"} ${name}`;
  const holes = Array.from({ length: 13 }, (_, i) => `<circle cx="765" cy="${60 + i * 42.5}" r="11"/>`).join("");
  const logoBlock = logo
    ? `<image href="${logo}" x="844" y="309" width="258" height="160" preserveAspectRatio="xMidYMid meet"/>`
    : `<text x="973" y="421" text-anchor="middle" font-family="Alexandria" font-weight="800" font-size="90" fill="#146b5b">${esc(store.initial || name.slice(0, 1))}</text>`;
  const active = coupon ? `<circle cx="683" cy="152" r="26" fill="#ffffff"/>
  <path d="M671 153 l8.5 8.5 l16 -18" fill="none" stroke="#146b5b" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="640" y="168" text-anchor="end" direction="rtl" font-family="Alexandria" font-weight="500" font-size="46" fill="#ffffff">فعّال</text>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <clipPath id="ticket"><rect x="30" y="60" width="1140" height="510" rx="52"/></clipPath>
  <rect width="1200" height="630" fill="#f3f7f5"/>
  <g clip-path="url(#ticket)"><rect x="30" y="60" width="735" height="510" fill="#146b5b"/><rect x="765" y="60" width="405" height="510" fill="#37826f"/></g>
  <g fill="#f3f7f5">${holes}<circle cx="30" cy="315" r="36"/><circle cx="1170" cy="315" r="36"/></g>
  ${active}
  ${coupon ? `<rect x="92" y="100" width="${pillWidth}" height="104" rx="52" fill="#ffffff"/>
  <text x="${92 + pillWidth / 2}" y="${152 + Math.round(pillSize * 0.34)}" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="800" font-size="${pillSize}" fill="#146b5b">${rtl(discount)}</text>` : ""}
  <text x="400" y="${336 + Math.round(bigSize * 0.35)}" text-anchor="middle" font-family="Alexandria" font-weight="800" font-size="${bigSize}" fill="#ffffff">${esc(big)}</text>
  <text x="400" y="514" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="500" font-size="${fit(footer, 620, 48, 0.56)}" fill="#ffffff">${rtl(footer)}</text>
  <rect x="824" y="141" width="298" height="104" rx="52" fill="#f5a03a"/>
  <text x="973" y="209" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="800" font-size="${code ? 44 : 40}" fill="#241503">${code ? "كود الخصم" : "عرض المتجر"}</text>
  <rect x="824" y="289" width="298" height="200" rx="34" fill="#ffffff"/>
  ${logoBlock}
</svg>`;
}
