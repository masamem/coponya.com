import { Apple, BookOpen, Gem, Gift, HeartPulse, MonitorSmartphone, Palette, Wrench, type LucideIcon } from "lucide-react";

const categoryPositions: Record<string, number> = {
  "أزياء": 0,
  "إلكترونيات": 1,
  "توصيل الطعام": 2,
  "السفر": 3,
  "الجمال والعناية": 4,
  "المنزل": 5,
  "الأطفال": 6,
  "الرياضة": 7,
};

/** Categories without 3D artwork use a line icon. */
const categoryIcons: Record<string, LucideIcon> = {
  "مجوهرات": Gem,
  "الهدايا": Gift,
  "الفنون": Palette,
  "الكتب والتعليم": BookOpen,
  "الخدمات": Wrench,
  "الصحة واللياقة": HeartPulse,
  "الأغذية": Apple,
  "المنتجات الرقمية": MonitorSmartphone,
};

/** Decorative artwork: the adjacent category name supplies the accessible label. */
export function CategoryIcon({ name }: { name: string }) {
  const position = categoryPositions[name];
  if (position === undefined) {
    const Icon = categoryIcons[name];
    return Icon ? <span className="category-icon" aria-hidden="true"><Icon size={22}/></span> : null;
  }
  return (
    <span className="category-icon category-icon--3d" aria-hidden="true">
      <span
        className="category-icon__art"
        style={{
          backgroundPosition: `${(position % 4) * (100 / 3)}% ${position < 4 ? 0 : 100}%`,
        }}
      />
    </span>
  );
}
