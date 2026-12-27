import { useCallback, useEffect, useRef } from "react";
import { Link } from "wouter";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import "./CategoryStrip.css";

const SPEED = 40; // pixels per second
const RESUME_MS = 2500; // rest after a swipe or an arrow click
const REDUCED_STEP_MS = 5000;

const now = () => performance.now();

export default function CategoryStrip({ names }: { names: string[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const hovered = useRef(false);
  const focused = useRef(false);
  const restUntil = useRef(0);

  // The list is rendered twice, so the rail can move past the last category
  // and jump back by one full cycle without a visible seam.
  const layout = useCallback(() => {
    const el = rail.current;
    const first = el?.children[0] as HTMLElement | undefined;
    const second = el?.children[1] as HTMLElement | undefined;
    if (!el || !first || !second) return null;
    const step = first.getBoundingClientRect().right - second.getBoundingClientRect().right;
    const perPage = Math.max(1, Math.floor(el.clientWidth / step));
    const cycle = step * names.length;
    return { pageWidth: step * perPage, cycle, moves: step > 0 && cycle > el.clientWidth };
  }, [names.length]);

  const rest = useCallback((ms = RESUME_MS) => { restUntil.current = now() + ms; }, []);

  // The rail is RTL, so scrollLeft runs from 0 to a negative value.
  const turnPage = useCallback((direction: 1 | -1, behavior: ScrollBehavior = "smooth") => {
    const el = rail.current;
    const info = layout();
    if (!el || !info?.moves) return;
    let at = Math.abs(el.scrollLeft) % info.cycle;
    if (direction < 0 && at < info.pageWidth) at += info.cycle;
    el.scrollTo({ left: -at, behavior: "instant" });
    el.scrollTo({ left: -(at + direction * info.pageWidth), behavior });
  }, [layout]);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const idle = () => !hovered.current && !focused.current && now() >= restUntil.current;

    // Visitors who turned animations off get a page change without any sliding.
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => { if (motion.matches && idle()) turnPage(1, "instant"); }, REDUCED_STEP_MS);

    let frame = 0;
    let last = 0;
    let at: number | null = null;
    let info = layout();
    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = Math.min(50, time - last);
      last = time;
      if (motion.matches || !info?.moves || !idle()) { at = null; return; }
      // Keep our own position: browsers round scrollLeft to whole pixels.
      at = ((at ?? Math.abs(el.scrollLeft)) + (SPEED * elapsed) / 1000) % info.cycle;
      el.scrollLeft = -at;
    };
    // Only run while the strip is on screen.
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      at = null;
      if (entry.isIntersecting) { last = now(); frame = requestAnimationFrame(tick); }
    });
    visible.observe(el);
    const resized = new ResizeObserver(() => { info = layout(); at = null; });
    resized.observe(el);
    return () => {
      window.clearInterval(timer);
      cancelAnimationFrame(frame);
      visible.disconnect();
      resized.disconnect();
    };
  }, [layout, turnPage]);

  const onArrow = (direction: 1 | -1) => {
    rest();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    turnPage(direction, reduced ? "instant" : "smooth");
  };

  return (
    <section className="category-strip" aria-labelledby="category-strip-title">
      <div className="container">
        <div className="category-strip__head">
          <h2 id="category-strip-title">اكتشف حسب التصنيف</h2>
          <Link href="/categories" className="text-link">جميع التصنيفات</Link>
        </div>
        <div
          className="category-strip__body"
          // Touch also fires a pointerenter with no matching leave, so only a mouse counts as hovering.
          onPointerEnter={(event) => { if (event.pointerType === "mouse") hovered.current = true; }}
          onPointerLeave={() => { hovered.current = false; }}
          onTouchStart={() => rest(Infinity)}
          onTouchEnd={() => rest()}
          onTouchCancel={() => rest()}
          onWheel={() => rest()}
          onFocus={(event) => { focused.current = event.target.matches(":focus-visible"); }}
          onBlur={() => { focused.current = false; }}
        >
          <button type="button" className="category-strip__arrow category-strip__arrow--prev" aria-label="التصنيفات السابقة" onClick={() => onArrow(-1)}>
            <ChevronRight size={18} />
          </button>
          <div className="category-strip__rail" ref={rail}>
            {[0, 1].flatMap((copy) => names.map((name) => (
              <Link
                href={`/categories/${encodeURIComponent(name)}`}
                className="category-strip__item"
                key={`${copy}-${name}`}
                aria-hidden={copy ? true : undefined}
                tabIndex={copy ? -1 : undefined}
              >
                <CategoryIcon name={name} />
                <span>{name}</span>
              </Link>
            )))}
          </div>
          <button type="button" className="category-strip__arrow category-strip__arrow--next" aria-label="التصنيفات التالية" onClick={() => onArrow(1)}>
            <ChevronLeft size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
