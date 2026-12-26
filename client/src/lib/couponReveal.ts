import { createContext } from "react";

/** What the reveal click already did: copied the code, opened the store in another tab. */
export type CouponReveal = { copied: boolean; opened: boolean };

/** The id of the coupon whose window was opened last, so its card can show the code. */
export const RevealedCoupon = createContext<string | null>(null);

/** Phones and tablets, where a new tab covers the current one completely. */
export function isTouchDevice(): boolean {
  return /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.matchMedia("(pointer: coarse)").matches;
}

/** The current page's address with that coupon's window open. */
export function couponWindowUrl(href: string, couponId: string): string {
  const url = new URL(href);
  url.searchParams.set("coupon", couponId);
  url.hash = "";
  return url.toString();
}

// On a computer the coupon's window opens in a new tab, so the tab that was clicked leaves a
// short-lived note telling it what already happened (a shared link has no note).
export const REVEAL_KEY = "coponya-reveal";
const NOTE_LIFETIME = 30_000;

export function writeRevealNote(id: string, reveal: CouponReveal, now = Date.now()): void {
  try { localStorage.setItem(REVEAL_KEY, JSON.stringify({ id, ...reveal, at: now })); } catch { /* storage is off */ }
}

export function readRevealNote(id: string, raw: string | null, now = Date.now()): CouponReveal | null {
  try {
    const note = JSON.parse(raw || "null");
    if (!note || note.id !== id || typeof note.at !== "number" || Math.abs(now - note.at) > NOTE_LIFETIME) return null;
    return { copied: note.copied === true, opened: note.opened === true };
  } catch {
    return null;
  }
}
