// Newsletter signups: the address goes to Supabase through newsletter_subscribe(), which
// stores it once and never reveals whether it was already on the list.
import { backendConfigured, backendRequest } from "./backend";
import { trackEvent } from "./vercelEvents";

const latinDigits = (v: string) => v.replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

/** The address as we store it (trimmed, lower case), or null when it does not look like an email. */
export function normalizeNewsletterEmail(value: unknown): string | null {
  const email = latinDigits(String(value ?? "")).trim().toLowerCase();
  return email.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export async function subscribeToNewsletter(email: string, source = "footer"): Promise<void> {
  if (!backendConfigured) throw new Error("backend not configured");
  await backendRequest("/rest/v1/rpc/newsletter_subscribe", { method: "POST", body: { p_email: email, p_source: source }, prefer: "return=minimal" });
  trackEvent("newsletter_signup", { source });
}

/** Spreadsheet-safe CSV of subscribers for export (Excel/Google Sheets, or import into Resend). */
export function subscribersCsv(rows: { email: string; status: string; source: string; created_at: string }[]): string {
  const cell = (v: string) => {
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v; // no formula injection
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const lines = rows.map(r => [r.email, r.status, r.source, r.created_at.slice(0, 10)].map(cell).join(","));
  return ["email,status,source,subscribed_on", ...lines].join("\n");
}
