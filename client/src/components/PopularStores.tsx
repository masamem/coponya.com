import { Link } from "wouter";
import { StoreLogo } from "@/components/StoreLogo";
import { storePath } from "@/lib/storeSlug";
import "./PopularStores.css";

type PopularStore = { name: string; initial: string; tone?: string; logoUrl?: string };

// Short lists repeat so each moving row is wider than the screen.
function fill<T>(items: T[], min: number): T[] {
  if (!items.length) return items;
  const out = [...items];
  while (out.length < min) out.push(...items);
  return out;
}

export default function PopularStores({ stores }: { stores: PopularStore[] }) {
  const withLogos = stores.filter((store) => store.logoUrl);
  if (withLogos.length < 4) return null;
  const rows = [0, 1].map((row) => {
    const own = withLogos.filter((_, index) => index % 2 === row);
    return { own: own.length, items: fill(own, 10) };
  });

  return (
    <section className="popular-stores section" aria-labelledby="popular-heading">
      <div className="container">
        <div className="section-heading">
          <div className="heading-copy">
            <span className="eyebrow">متاجر موثوقة</span>
            <h2 id="popular-heading">أشهر المتاجر</h2>
            <p>اختر متجرك وشوف أكواد الخصم المتاحة له</p>
          </div>
        </div>
        <div className="popular-window">
          {rows.map(({ own, items }, row) => (
            <div className={`popular-track${row ? " popular-track--reverse" : ""}`} key={row}>
              {[0, 1].map((copy) => (
                <div className="popular-set" key={copy} aria-hidden={copy === 1 ? true : undefined}>
                  {items.map((store, index) => {
                    const repeat = copy === 1 || index >= own;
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
                        <span className="popular-name">{store.name.split(" - ")[0]}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
        <Link href="/stores" className="popular-all">عرض جميع المتاجر</Link>
      </div>
    </section>
  );
}
