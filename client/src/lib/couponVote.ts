import { backendRequest } from "./backend";

type SavedVote = { voter: string; worked: boolean };
const keyFor = (couponId: string) => `coponya-vote-${couponId}`;

function readVote(couponId: string): SavedVote | null {
  try {
    const saved = JSON.parse(localStorage.getItem(keyFor(couponId)) || "null");
    return saved && typeof saved.voter === "string" && typeof saved.worked === "boolean" ? saved : null;
  } catch { return null; }
}

/** What this browser already answered about a coupon, or null. */
export const savedVote = (couponId: string): boolean | null => readVote(couponId)?.worked ?? null;

/**
 * Saves "فعال / غير فعال" for a coupon. The voter id is random, made per coupon and kept only in
 * this browser: it lets a changed answer replace the first one without identifying anyone.
 */
export async function sendVote(couponId: string, worked: boolean): Promise<void> {
  const voter = readVote(couponId)?.voter ?? crypto.randomUUID();
  await backendRequest<void>("/rest/v1/rpc/log_coupon_vote", { method: "POST", body: { p_coupon_id: couponId, p_worked: worked, p_voter: voter } });
  try { localStorage.setItem(keyFor(couponId), JSON.stringify({ voter, worked })); } catch { /* private mode: the answer still counted */ }
}
