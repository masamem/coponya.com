// /unsubscribe?t=<token>: the link at the bottom of every newsletter email.
// Opening it only asks; the POST does it, because mail scanners open links on their own.
// Mail apps' own "unsubscribe" button sends the same POST (List-Unsubscribe-Post).
export const dynamic = "force-dynamic";

const backendUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "").replace(/\/$/, "");
const publicKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || "";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const tokenOf = (request: Request) => {
  const token = new URL(request.url).searchParams.get("t") ?? "";
  return UUID.test(token) ? token : null;
};

function page(status: number, title: string, text: string, action = `<a class="b" href="/">العودة إلى كوبونيا</a>`): Response {
  return new Response(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | كوبونيا</title><link rel="icon" href="/favicon.ico"><style>
@font-face{font-family:Alexandria;src:url(/fonts/alexandria/Alexandria-Variable.ttf) format("truetype");font-weight:100 900;font-display:swap}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px 16px;background:#eef5f1;color:#1e2a28;font-family:Alexandria,Tahoma,sans-serif;text-align:center}
main{width:100%;max-width:460px;padding:36px 24px;border-radius:22px;background:#fff}img{width:150px;height:auto}h1{margin:22px 0 8px;font-size:23px;line-height:1.5}p{margin:0 0 24px;color:#5c6965;font-size:16px;line-height:1.9}
.b{display:inline-block;padding:13px 30px;border:0;border-radius:13px;background:#146b5b;color:#fff;font:600 16px/1.5 Alexandria,Tahoma,sans-serif;text-decoration:none;cursor:pointer}.b:focus-visible{outline:3px solid #f59b52;outline-offset:2px}
</style></head><body><main><img src="/brand/coponya-logo-email.png" alt="كوبونيا" width="450" height="178"><h1>${title}</h1><p>${text}</p>${action}</main></body></html>`, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" },
  });
}

const badLink = () => page(400, "الرابط غير مكتمل", "افتح رابط إلغاء الاشتراك من أسفل الرسالة، أو راسلنا على info@coponya.com.");

export function GET(request: Request) {
  if (!tokenOf(request)) return badLink();
  return page(200, "إلغاء الاشتراك في النشرة", "لن تصلك رسائل الكوبونات من كوبونيا بعد الإلغاء.", `<form method="post"><button class="b" type="submit">إلغاء اشتراكي</button></form>`);
}

export async function POST(request: Request) {
  const token = tokenOf(request);
  if (!token) return badLink();
  try {
    const response = await fetch(`${backendUrl}/rest/v1/rpc/newsletter_unsubscribe`, {
      method: "POST",
      headers: { apikey: publicKey, "Content-Type": "application/json" },
      body: JSON.stringify({ p_token: token }),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw new Error(String(response.status));
  } catch {
    return page(502, "تعذر الإلغاء الآن", "حاول مرة أخرى بعد قليل، أو راسلنا على info@coponya.com.");
  }
  return page(200, "تم إلغاء اشتراكك", "لن تصلك رسائل أخرى من نشرة كوبونيا. يمكنك الاشتراك مجدداً في أي وقت.");
}
