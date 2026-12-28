import type { MetadataRoute } from "next";
import { siteBrand } from "@/lib/siteBrand";
import { articles } from "@/lib/articles";
import { legalPages, legalUpdated } from "@/lib/legal";
import { categories } from "@/lib/data";
import { storePath } from "@/lib/storeSlug";
import { loadCatalog } from "@/lib/serverCatalog";
import { fetchStoreSitemapPaths } from "../scripts/storeSitemap";
import { couponDates } from "../scripts/couponDates";

export const revalidate = 3600;

// /categories is left out: it shows the same directory as /coupons, which is its canonical address.
const fixedPaths = ["/", "/stores", "/coupons", "/deals", "/ramadan", "/blog", "/contact", "/submit-coupon", "/links"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const stores = await fetchStoreSitemapPaths(process.env.VITE_SUPABASE_URL || undefined, process.env.VITE_SUPABASE_PUBLISHABLE_KEY || undefined);
  // Dates come only from saved records (coupon added or checked, page updated); pages without one carry none.
  const dates = couponDates((await loadCatalog())?.coupons ?? []);
  const entries = new Map<string, string | undefined>();
  for (const path of fixedPaths) entries.set(path, ["/", "/coupons", "/deals", "/stores"].includes(path) ? dates.latest : undefined);
  for (const [path, page] of Object.entries(legalPages)) entries.set(path, page.updated || (path === "/about" ? undefined : legalUpdated));
  for (const article of articles) entries.set(`/blog/${article.slug}`, article.published);
  // Categories without a coupon are noindex until they have one.
  for (const [name] of categories) if (dates.byCategory.has(name)) entries.set(`/categories/${encodeURIComponent(name)}`, dates.byCategory.get(name));
  const byStorePath = new Map(Array.from(dates.byStore, ([name, date]) => [storePath(name), date]));
  for (const path of stores) entries.set(path, byStorePath.get(path));
  return Array.from(entries, ([path, lastModified]) => ({ url: siteBrand.origin + path, ...(lastModified ? { lastModified } : {}) }));
}
