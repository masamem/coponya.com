import { Plane, House, Shirt, Sparkles, Plug, TicketPercent, ShoppingBag, type LucideIcon } from "lucide-react";
import "./ArticleCover.css";

const covers: Record<string, [icon: LucideIcon, tone: string]> = {
  "السفر": [Plane, "sky"],
  "المنزل": [House, "sand"],
  "أزياء": [Shirt, "rose"],
  "الجمال والعناية": [Sparkles, "lilac"],
  "إلكترونيات": [Plug, "ink"],
  "الكوبونات": [TicketPercent, "apricot"],
  "التسوق": [ShoppingBag, "olive"],
};

/** Decorative cover drawn from the article's topic, so guides don't all share one picture. */
export function ArticleCover({ category, large = false }: { category: string; large?: boolean }) {
  const [Icon, tone] = covers[category] || covers["التسوق"];
  return (
    <span className={`article-cover article-cover--${tone}${large ? " article-cover--large" : ""}`} aria-hidden="true">
      <span className="article-cover__disc"><Icon strokeWidth={1.5} /></span>
    </span>
  );
}
