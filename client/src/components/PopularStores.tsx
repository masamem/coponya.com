import { storeShortName } from "@/lib/storeName";
import { storePath } from "@/lib/storeSlug";
import { POPULAR_STORES } from "@/lib/homePicks";
import { Link } from "wouter";
import { StoreLogo } from "@/components/StoreLogo";
import "./PopularStores.css";

type PopularStore = { name: string; initial: string; tone?: string; logoUrl?: string; discount?: string; cashback?: boolean };

// Short lists repeat so the moving row is wider than the screen.
function fill<T>(items: T[], min: number): T[] {
  if (!items.length) return items;
  const out = [...items];
  while (out.length < min) out.push(...items);
  return out;
}

/** One moving row of store logos, in the order given; each opens that store's page. */
export default function PopularStores({ stores }: { stores: PopularStore[] }) {
  const withLogos = stores.filter((store) => store.logoUrl).slice(0, POPULAR_STORES);
  if (withLogos.length < 4) return null;
  const items = fill(withLogos, 10);

  return (
    <section className="popular-stores section" aria-labelledby="popular-heading">
      <div className="container">
        <div className="section-heading">
          <div className="heading-copy">
            <h2 id="popular-heading">أشهر المتاجر</h2>
          </div>
          <Link href="/stores" className="text-link">عرض جميع المتاجر</Link>
        </div>
        <div className="popular-window">
          <div className="popular-track">
            {[0, 1].map((copy) => (
              <div className="popular-set" key={copy} aria-hidden={copy === 1 ? true : undefined}>
                {items.map((store, index) => {
                  const repeat = copy === 1 || index >= withLogos.length;
                  return (
                    <Link
                      href={storePath(store.name)}
                      className="popular-store"
                      key={`${store.name}-${index}`}
                      tabIndex={repeat ? -1 : undefined}
                      aria-hidden={repeat && copy === 0 ? true : undefined}
                    >
                      <span className="popular-logo">
                        <StoreLogo initial={store.initial} tone={store.tone} logoUrl={store.logoUrl} />
                      </span>
                      <span className="popular-name" dir="rtl">{storeShortName(store.name)}</span>{" "}
                      {store.discount && <span className="popular-deal" dir="rtl">{store.cashback ? "استرداد نقدي" : "خصم"} {store.discount}</span>}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
