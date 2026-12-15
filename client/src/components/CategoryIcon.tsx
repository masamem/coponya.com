// Each sprite is a 4×2 grid of 3D category artworks; a category maps to its sheet and cell.
const SHEET_1 = "/brand/category-icons-circles.jpg";
const SHEET_2 = "/brand/category-icons-circles-2.jpg";

const categoryArt: Record<string, [sheet: string, position: number]> = {
  "أزياء": [SHEET_1, 0],
  "إلكترونيات": [SHEET_1, 1],
  "توصيل الطعام": [SHEET_1, 2],
  "السفر": [SHEET_1, 3],
  "الجمال والعناية": [SHEET_1, 4],
  "المنزل": [SHEET_1, 5],
  "الأطفال": [SHEET_1, 6],
  "الرياضة": [SHEET_1, 7],
  "الكتب والتعليم": [SHEET_2, 0],
  "الفنون": [SHEET_2, 1],
  "الهدايا": [SHEET_2, 2],
  "مجوهرات": [SHEET_2, 3],
  "المنتجات الرقمية": [SHEET_2, 4],
  "الأغذية": [SHEET_2, 5],
  "الصحة واللياقة": [SHEET_2, 6],
  "الخدمات": [SHEET_2, 7],
};

/** Decorative artwork: the adjacent category name supplies the accessible label. */
export function CategoryIcon({ name }: { name: string }) {
  const art = categoryArt[name];
  if (!art) return null;
  const [sheet, position] = art;
  return (
    <span className="category-icon category-icon--3d" aria-hidden="true">
      <span
        className="category-icon__art"
        style={{
          backgroundImage: `url('${sheet}')`,
          backgroundPosition: `${(position % 4) * (100 / 3)}% ${position < 4 ? 0 : 100}%`,
        }}
      />
    </span>
  );
}
