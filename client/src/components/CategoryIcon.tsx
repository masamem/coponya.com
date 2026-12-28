import { CATEGORY_ICONS } from "@/lib/categoryIcons";

/** Decorative artwork: the adjacent category name supplies the accessible label. */
export function CategoryIcon({ name }: { name: string }) {
  const file = CATEGORY_ICONS[name];
  if (!file) return null;
  return (
    <span className="category-icon category-icon--art" aria-hidden="true">
      <img src={`/brand/categories/${file}.svg`} alt="" width={48} height={48} loading="lazy" decoding="async" />
    </span>
  );
}
