// /api/health: for the uptime monitor (UptimeRobot). Answers 200 "ok" when the site can
// reach its database and 503 when it cannot, so an outage of either one sends an alert.
// Never cached, never indexed, and it reveals nothing beyond up/down.
export const dynamic = "force-dynamic";

const backendUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "").replace(/\/$/, "");
const publicKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || "";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Content-Type": "text/plain; charset=utf-8" };

async function databaseUp(): Promise<boolean> {
  if (!backendUrl || !publicKey) return false;
  try {
    const response = await fetch(`${backendUrl}/rest/v1/stores?select=id&active=eq.true&limit=1`, {
      headers: { apikey: publicKey },
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function GET() {
  return (await databaseUp()) ? new Response("ok", { headers }) : new Response("database unavailable", { status: 503, headers });
}

export async function HEAD() {
  return new Response(null, { status: (await databaseUp()) ? 200 : 503, headers });
}
