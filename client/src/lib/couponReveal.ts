import { createContext } from "react";

/** What a click already did: copied the code, opened the store in another tab. */
export type CouponReveal = { copied: boolean; opened: boolean };

/** The id of the coupon whose window was opened last, so its card can show the code. */
export const RevealedCoupon = createContext<string | null>(null);
