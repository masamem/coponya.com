// Each sprite is a 4×2 grid of 3D category artworks; a category maps to its sheet and cell.
const SHEET_1 = "/brand/category-icons-mint-1.jpg";
const SHEET_2 = "/brand/category-icons-mint-2.jpg";
const SHEET_3 = "/brand/category-icons-mint-3.jpg";
const SHEET_4 = "/brand/category-icons-mint-4.jpg";

const categoryArt: Record<string, [sheet: string, position: number]> = {
  "الحقائب والشنط": [SHEET_1, 0],
  "الإلكترونيات والأجهزة": [SHEET_1, 1],
  "تطبيقات التوصيل": [SHEET_1, 2],
  "السفر والفنادق": [SHEET_1, 3],
  "الصحة والجمال": [SHEET_1, 4],
  "المنزل والأثاث": [SHEET_1, 5],
  "الأم والطفل": [SHEET_1, 6],
  "الرياضة واللياقة": [SHEET_1, 7],
  "الكتب والقرطاسية": [SHEET_2, 0],
  "الهدايا والإكسسوارات": [SHEET_2, 1],
  "الذهب والمجوهرات": [SHEET_2, 2],
  "التطبيقات والبرامج": [SHEET_2, 3],
  "الغذاء": [SHEET_2, 4],
  "المستلزمات الطبية": [SHEET_2, 5],
  "الأزياء والملابس": [SHEET_2, 6],
  "الأحذية": [SHEET_2, 7],
  "الألعاب": [SHEET_3, 0],
  "البخور والعود": [SHEET_3, 1],
  "الحيوانات الأليفة": [SHEET_3, 2],
  "العدسات والنظارات": [SHEET_3, 3],
  "العطور": [SHEET_3, 4],
  "البطاقات الرقمية": [SHEET_3, 5],
  "السوبر ماركت والبقالة": [SHEET_3, 6],
  "السيارات والمركبات": [SHEET_3, 7],
  "الصيدليات": [SHEET_4, 0],
  "الكماليات": [SHEET_4, 1],
  "التسوق الشامل": [SHEET_4, 2],
  "القهوة والمشروبات": [SHEET_4, 3],
  "مستلزمات الرجل": [SHEET_4, 4],
  "الكشتات والرحلات": [SHEET_4, 5],
  "التعليم والدورات": [SHEET_4, 6],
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
