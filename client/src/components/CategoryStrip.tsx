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

  // Items per page and the distance between pages, read from the laid-out rail.
  const layout = useCallback(() => {
    const el = rail.current;
    const first = el?.children[0] as HTMLElement | undefined;
    const second = el?.children[1] as HTMLElement | undefined;
    if (!el || !first) return null;
    const step = second ? Math.abs(first.getBoundingClientRect().right - second.getBoundingClientRect().right) : first.offsetWidth;
    const style = getComputedStyle(el);
    const inner = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const perPage = Math.max(1, Math.floor((inner + 1 + (step - first.offsetWidth)) / step));
    return { step, perPage, count: el.children.length };
  }, []);

  // The rail is RTL, so scrollLeft runs from 0 to a negative value.
  const measure = useCallback(() => {
    const el = rail.current;
    const info = layout();
    if (!el || !info) return;
    const total = Math.ceil(info.count / info.perPage);
    setPages(total);
    const max = el.scrollWidth - el.clientWidth;
    const at = Math.abs(el.scrollLeft);
    setPage(at >= max - 2 ? total - 1 : Math.min(total - 1, Math.round(at / (info.step * info.perPage))));
  }, [layout]);

  const goTo = useCallback((target: number) => {
    const el = rail.current;
    const info = layout();
    if (!el || !info) return;
    const next = ((target % pages) + pages) % pages;
    el.scrollTo({ left: -next * info.step * info.perPage, behavior: "smooth" });
  }, [pages, layout]);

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
            {names.map((name) => (
              <Link href={`/categories/${encodeURIComponent(name)}`} className="category-strip__item" key={name}>
                <CategoryIcon name={name} />
                <span>{name}</span>
              </Link>
            ))}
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
