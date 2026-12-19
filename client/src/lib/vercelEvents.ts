// Vercel Web Analytics custom events (cookieless, no personal data). The va() queue is
// defined in app/layout.tsx before the insights script loads; outside production the
// script does not record anything, so these calls are harmless in previews and tests.
type EventData = Record<string, string | number | boolean | null>;
declare global { interface Window { va?: (...args: unknown[]) => void } }

/** Vercel keeps event values short; long names are cut rather than dropped. */
const short = (v: EventData[string]) => (typeof v === "string" ? v.slice(0, 120) : v);

export function trackEvent(name: string, data: EventData = {}): void {
  if (typeof window === "undefined" || typeof window.va !== "function") return;
  try { window.va("event", { name, data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, short(v)])) }); } catch { /* never block a click */ }
}
