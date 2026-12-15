import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import "./CategoryStrip.css";

const AUTOPLAY_MS = 3500;

export default function CategoryStrip({ names }: { names: string[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);

  // Items per page and the distance between items, read from the laid-out rail.
  // The list is rendered twice so the rail can keep moving past the last
  // category and land seamlessly back on the first one.
  const layout = useCallback(() => {
    const el = rail.current;
    const first = el?.children[0] as HTMLElement | undefined;
    const second = el?.children[1] as HTMLElement | undefined;
    if (!el || !first || !names.length) return null;
    const step = second ? Math.abs(first.getBoundingClientRect().right - second.getBoundingClientRect().right) : first.offsetWidth;
    const style = getComputedStyle(el);
    const inner = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const perPage = Math.max(1, Math.floor((inner + 1 + (step - first.offsetWidth)) / step));
    const pageWidth = step * perPage;
    return { perPage, pageWidth, cycle: step * names.length, total: Math.ceil(names.length / perPage) };
  }, [names.length]);

  // The rail is RTL, so scrollLeft runs from 0 to a negative value.
  const measure = useCallback(() => {
    const el = rail.current;
    const info = layout();
    if (!el || !info) return;
    let at = Math.abs(el.scrollLeft);
    if (at >= info.cycle - 1) {
      at -= info.cycle;
      el.scrollTo({ left: -at, behavior: "instant" as ScrollBehavior });
    }
    setPages(info.total);
    setPage(Math.min(info.total - 1, Math.round(at / info.pageWidth)));
  }, [layout]);

  const goTo = useCallback((target: number) => {
    const el = rail.current;
    const info = layout();
    if (!el || !info) return;
    if (target < 0) {
      // Step back from the first page through the copy at the end.
      el.scrollTo({ left: -info.cycle, behavior: "instant" as ScrollBehavior });
      el.scrollTo({ left: -(info.cycle - info.pageWidth), behavior: "smooth" });
      return;
    }
    const left = target >= info.total ? info.cycle : target * info.pageWidth;
    el.scrollTo({ left: -left, behavior: "smooth" });
  }, [layout]);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, names.length]);

  useEffect(() => {
    if (paused || pages < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => goTo(page + 1), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, pages, page, goTo]);

  return (
    <section className="category-strip" aria-labelledby="category-strip-title">
      <div className="container">
        <div className="category-strip__head">
          <h2 id="category-strip-title">اكتشف حسب التصنيف</h2>
          <Link href="/categories" className="text-link">جميع التصنيفات</Link>
        </div>
        <div
          className="category-strip__body"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <button type="button" className="category-strip__arrow category-strip__arrow--prev" aria-label="التصنيفات السابقة" onClick={() => goTo(page - 1)}>
            <ChevronRight size={18} />
          </button>
          <div className="category-strip__rail" ref={rail} onScroll={measure}>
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
          <button type="button" className="category-strip__arrow category-strip__arrow--next" aria-label="التصنيفات التالية" onClick={() => goTo(page + 1)}>
            <ChevronLeft size={18} />
          </button>
        </div>
        {pages > 1 && (
          <div className="category-strip__dots">
            {Array.from({ length: pages }, (_, index) => (
              <button
                type="button"
                key={index}
                className={index === page ? "is-active" : undefined}
                aria-label={`صفحة التصنيفات ${index + 1}`}
                aria-current={index === page ? "true" : undefined}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
