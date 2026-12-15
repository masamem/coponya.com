import { useRef } from "react";
import { Link } from "wouter";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import "./CategoryStrip.css";

export default function CategoryStrip({ names }: { names: string[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const move = (direction: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    // RTL: positive direction moves toward the next items on the left.
    el.scrollBy({ left: -direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section className="category-strip" aria-labelledby="category-strip-title">
      <div className="container">
        <div className="category-strip__head">
          <h2 id="category-strip-title">اكتشف حسب التصنيف</h2>
          <Link href="/categories" className="text-link">جميع التصنيفات</Link>
        </div>
        <div className="category-strip__body">
          <button type="button" className="category-strip__arrow category-strip__arrow--prev" aria-label="التصنيفات السابقة" onClick={() => move(-1)}>
            <ChevronRight size={18} />
          </button>
          <div className="category-strip__rail" ref={rail}>
            {names.map((name) => (
              <Link href={`/categories/${encodeURIComponent(name)}`} className="category-strip__item" key={name}>
                <CategoryIcon name={name} />
                <span>{name}</span>
              </Link>
            ))}
          </div>
          <button type="button" className="category-strip__arrow category-strip__arrow--next" aria-label="التصنيفات التالية" onClick={() => move(1)}>
            <ChevronLeft size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
