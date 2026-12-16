// /store-image/<store-slug>: a coupon-ticket picture for a store page (Google Images, link previews).
// The code is masked, so the full code is still reached through Coponya's own link.
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { Resvg } from "@resvg/resvg-js";
import { loadCatalog } from "@/lib/serverCatalog";
import { findStoreBySegment } from "@/lib/storeSlug";
import { bestCoupon, storeImageSvg } from "@/lib/storeImage";
import { stores as demoStores, coupons as demoCoupons } from "@/lib/data";
import type { Store } from "@/lib/catalog";

export const revalidate = 3600;

const fontDir = path.join(process.cwd(), "public/fonts/alexandria");
const fontFiles = ["Alexandria-Medium.ttf", "Alexandria-ExtraBold.ttf"].map(f => path.join(fontDir, f));

/** Fetches the store logo as a data URI resvg can draw (PNG, JPEG, GIF or WebP); null when unavailable. */
async function logoData(url?: string): Promise<string | null> {
  if (!url || !/^https:\/\//.test(url)) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5_000), next: { revalidate: 86_400 } });
    if (!res.ok) return null;
    const type = (res.headers.get("content-type") || "").split(";")[0].trim();
    if (!/^image\/(png|jpe?g|gif|webp)$/.test(type)) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length > 2_000_000) return null;
    // resvg can't decode WebP (Salla's CDN serves WebP), so normalise every logo to PNG.
    const png = await sharp(bytes).resize({ width: 560, height: 308, fit: "inside", withoutEnlargement: true }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = decodeURIComponent((await params).slug).replace(/\.png$/, "");
  const catalog = await loadCatalog();
  const stores: Store[] = catalog?.stores ?? demoStores;
  const coupons = catalog?.coupons ?? demoCoupons;
  const { store } = findStoreBySegment(stores, slug);
  if (!store) return new Response("Not found", { status: 404 });
  const coupon = bestCoupon(coupons.filter(c => c.store === store.name));
  const svg = storeImageSvg(store, coupon, await logoData(store.logoUrl));
  const png = new Resvg(svg, {
    fitTo: { mode: "width", value: 1200 },
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: "Alexandria" },
  }).render().asPng();
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
  });
}
