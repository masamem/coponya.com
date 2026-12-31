import "./StoreCardsBanner.css";

type Card = { src: string; background: string; width: number; photo?: boolean };

const logo = (slug: string) => `/brand/banners/cards/${slug}.webp`;

/** width is the logo's share of the card in %. photo: the logo brings its own background colour, so it is not blended into the card. */
const cards = {
  coponya: { src: "/brand/coponya-footer-white-v6.svg", background: "#146b5b", width: 76, photo: true },
  siraj: { src: logo("siraj"), background: "#baad9c", width: 100, photo: true },
  areej: { src: logo("areej"), background: "#ffd9b8", width: 74 },
  odabaa: { src: logo("al-odabaa"), background: "#6f5185", width: 86, photo: true },
  noon: { src: logo("noon"), background: "#fcee12", width: 58, photo: true },
  bayte: { src: logo("bayte-shop"), background: "#fff", width: 58 },
  kadi: { src: logo("kadi-outdoor"), background: "#fff", width: 74 },
  aayon: { src: logo("aayon"), background: "#d9efe5", width: 72 },
  smartSwitch: { src: logo("smart-switch"), background: "#242424", width: 100, photo: true },
  saq: { src: logo("saq-flower"), background: "#ffd9b8", width: 66 },
  jaafar: { src: logo("bin-jaafar"), background: "#fff", width: 60 },
  hadaf: { src: logo("hadaf-institute"), background: "#e4f3ec", width: 78 },
  stylish: { src: logo("stylish-one"), background: "#fff", width: 62 },
} satisfies Record<string, Card>;

/** Five cards per column, because the motion in the CSS has five places. Phones hide the last column. */
const columns: (keyof typeof cards)[][] = [
  ["hadaf", "siraj", "bayte", "areej", "jaafar"],
  ["kadi", "smartSwitch", "noon", "aayon", "stylish"],
  ["saq", "coponya", "kadi", "odabaa", "noon"],
  ["bayte", "hadaf", "aayon", "stylish", "areej"],
];

/** The first home page banner: store cards that jump one place at a time, neighbouring columns in opposite directions.
    The link around it carries the accessible name, so everything here is decorative. */
export default function StoreCardsBanner() {
  return (
    <span className="scb" aria-hidden="true">
      <span className="scb__stage">
        {columns.map((column, index) => (
          <span key={index} className="scb__column">
            {column.map((name, place) => {
              const card: Card = cards[name];
              return (
                <span key={name} className="scb__card" style={{ background: card.background, animationDelay: `calc(${-place} * var(--scb-step))` }}>
                  <img src={card.src} alt="" decoding="async" style={{ width: `${card.width}%`, mixBlendMode: card.photo ? undefined : "multiply" }} />
                </span>
              );
            })}
          </span>
        ))}
        <span className="scb__text">
          <span className="scb__title"><span>كل توفير </span><span>يبدأ <em>بكوبونيا</em></span></span>
          <span className="scb__lead">كودك جاهز، انسخه ووفّر<span className="scb__wide"> في ثوانٍ</span></span>
          <span className="scb__cta">اكتشف كوبونك الآن</span>
        </span>
      </span>
    </span>
  );
}
