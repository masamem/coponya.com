/** Short Arabic time phrases for coupon cards ("تم التحقق قبل 3 ساعات", "ينتهي خلال 9 أيام"). */

import { counted } from "./arabicCount";

const DAY = 86_400_000;

const minutes = (n: number) => counted(n, "دقيقة", "دقيقتين", "دقائق", "دقيقة");
const hours = (n: number) => counted(n, "ساعة", "ساعتين", "ساعات", "ساعة");
const days = (n: number) => counted(n, "يوم", "يومين", "أيام", "يوماً");

/** "قبل 3 ساعات" for a past timestamp, or "" when there is none or it can't be read. */
export function timeAgo(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return "";
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return "";
  const diff = Math.max(0, now - then);
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "الآن";
  if (mins < 60) return `قبل ${minutes(mins)}`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `قبل ${hours(hrs)}`;
  const d = Math.floor(hrs / 24);
  if (d < 30) return `قبل ${days(d)}`;
  return "";
}

// Expiry dates are calendar days in Saudi time (UTC+3, no daylight saving).
function riyadhDay(ms: number): number {
  return Math.floor((ms + 3 * 3_600_000) / DAY);
}

/** Whole days until an expiry date (YYYY-MM-DD): 0 on the last day, negative once it has passed, null when there is none. */
export function daysLeft(date: string | null | undefined, now = Date.now()): number | null {
  if (!date) return null;
  const end = Date.parse(`${date.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(end) ? null : Math.floor(end / DAY) - riyadhDay(now);
}

/** "ينتهي خلال 9 أيام" for an expiry date (YYYY-MM-DD), or "" when there is none. */
export function endsIn(date: string | null | undefined, now = Date.now()): string {
  const left = daysLeft(date, now);
  if (left === null) return "";
  if (left < 0) return "انتهى";
  if (left === 0) return "ينتهي اليوم";
  if (left === 1) return "ينتهي غداً";
  return `ينتهي خلال ${days(left)}`;
}

/** Whether a timestamp falls within the last `withinDays` days. */
export function isRecent(iso: string | null | undefined, withinDays: number, now = Date.now()): boolean {
  if (!iso) return false;
  const then = Date.parse(iso);
  return !Number.isNaN(then) && now - then >= 0 && now - then < withinDays * DAY;
}
