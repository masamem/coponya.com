import { normalizeSearch, type Coupon } from "./catalog";

/** The Ramadan offers page. Its address carries no year, so the same page is reused every season. */
export const RAMADAN_PATH = "/ramadan";
/** The highlighted menu link appears only once this many Ramadan offers are published. */
export const RAMADAN_MENU_MIN = 5;

/** A coupon belongs to the page when its title or description names Ramadan ("رمضان", "رمضانية", "الرمضاني"). */
export const isRamadanOffer = (c: Pick<Coupon, "title" | "description">) =>
  normalizeSearch(`${c.title} ${c.description}`).includes("رمضان");

export const showRamadanLink = (coupons: Pick<Coupon, "title" | "description">[]) =>
  coupons.filter(isRamadanOffer).length >= RAMADAN_MENU_MIN;
