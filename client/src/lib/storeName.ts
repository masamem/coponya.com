/** The name shoppers see: "Areej - متجر أريج" → "أريج", "noon - نون" → "نون", "shein" → "shein".
 * Display only: links, search and coupon matching keep the full stored name. */
export function storeShortName(name: string): string {
  const arabic = name.split(" - ").map(p => p.trim()).find(p => /[\u0600-\u06FF]/.test(p)) || name;
  return arabic.replace(/^متجر\s+(?=\S)/, "");
}

/** The year written in store titles, in Saudi time. December already shows the coming year,
 * because shoppers start searching for it before it begins. */
export function titleYear(now = Date.now()): number {
  const riyadh = new Date(now + 3 * 3_600_000);
  return riyadh.getUTCFullYear() + (riyadh.getUTCMonth() === 11 ? 1 : 0);
}

/** Puts the year in a search title: an older year is replaced, otherwise it goes before the first
 * discount or code ("كود خصم بن جعفر 10% | …" → "كود خصم بن جعفر 2027 - 10% | …") or ends the first part. */
export function withTitleYear(title: string, year = titleYear()): string {
  if (/(?<!\d)20[23]\d(?!\d)/.test(title)) return title.replace(/(?<!\d)20[23]\d(?!\d)/g, String(year));
  const [first, ...rest] = title.split(" | ");
  const dated = first.replace(/\s+(?=(?:\d+%|(?=[A-Z0-9]*\d)[A-Z][A-Z0-9]+)(?:\s|$))/, ` ${year} - `);
  return [dated === first ? `${first} ${year}` : dated, ...rest].join(" | ");
}
