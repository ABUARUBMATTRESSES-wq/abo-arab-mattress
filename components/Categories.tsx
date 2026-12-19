import Link from "next/link";
import { products } from "@/lib/products";
import { sections, sectionOf } from "@/lib/taxonomy";

// صور كروت الأقسام: مقصوصة على مساحة الصورة فقط (من غير شريط العنوان المطبوع على صورة المنتج)
// بمقاس 4:3 بالظبط زي الكارت، فمفيش أي قص للكلام. مع نسخة 400 بكسل للأجهزة الصغيرة.
const cardImages: Record<string, string> = {
  "/img/branded/1-almany-1.webp": "/img/cards/cat-1-almany-1.webp",
  "/img/branded/355-plumas-1.webp": "/img/cards/cat-355-plumas-1.webp",
  "/img/branded/223-marriott-22-1.webp": "/img/cards/cat-223-marriott-22-1.webp",
  "/img/branded/257-medi-pedic-1.webp": "/img/cards/cat-257-medi-pedic-1.webp",
  "/img/branded/253-mattresses-toppers-1.webp": "/img/cards/cat-253-mattresses-toppers-1.webp",
  "/img/branded/156-fiber-pillow-1.webp": "/img/cards/cat-156-fiber-pillow-1.webp",
  "/img/branded/290-microfiber-pillow-1.webp": "/img/cards/cat-290-microfiber-pillow-1.webp",
  "/img/branded/273-memory-contour-pillow-1.webp": "/img/cards/cat-273-memory-contour-pillow-1.webp",
  "/img/branded/189-janssen-waterproof-protector-1.webp": "/img/cards/cat-189-janssen-waterproof-protector-1.webp",
  "/img/branded/247-mattress-roll-1.webp": "/img/cards/cat-247-mattress-roll-1.webp",
  "/img/branded/465-waterproof-cotton-mattress-protector-1.webp": "/img/cards/cat-465-waterproof-cotton-mattress-protector-1.webp",
};

// صور مقاطع (cutaway) بتوضح البناء من جوه — بتاخد الأولوية على صورة المنتج في كارت القسم
const sectionImages: Record<string, string> = {
  "spring-connected": "/img/cards/section-spring-connected.webp",
  "spring-pocket": "/img/cards/section-spring-pocket.webp",
  "pocket-memory": "/img/cards/section-pocket-memory.webp",
  "medical": "/img/cards/section-medical.webp",
};

export default function Categories() {
  const cards = sections.map((s) => {
    const items = products.filter((p) => sectionOf(p) === s.slug);
    const withImage = items.find((p) => p.images && p.images.length);
    const productImage = withImage ? withImage.images[0] : null;
    const image = sectionImages[s.slug] ?? (productImage ? cardImages[productImage] ?? productImage : null);
    return { ...s, count: items.length, image };
  });
  return (
    <section className="container-app py-14">
      <div className="mb-8 text-center">
        <h2 className="section-title">تسوق حسب القسم</h2>
        <p className="mt-2 text-navy/70">كل اللي يخص نومتك في مكان واحد</p>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map((cat) => (
          <Link
            key={cat.slug}
            href={`/shop?section=${cat.slug}`}
            className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:border-gold"
          >
            <span className="block aspect-[4/3] overflow-hidden bg-navy/5">
              {cat.image ? (
                <img
                  src={cat.image}
                  srcSet={`${cat.image.replace(".webp", "-400.webp")} 400w, ${cat.image} 800w`}
                  sizes="(min-width: 1024px) 380px, 50vw"
                  alt={cat.name}
                  className={`h-full w-full ${sectionImages[cat.slug] ? "object-contain" : "object-cover"} transition group-hover:scale-105`}
                  loading="lazy"
                />
              ) : null}
            </span>
            <span className="flex flex-1 flex-col gap-1 p-4 text-center">
              <span className="font-extrabold text-navy">{cat.name}</span>
              <span className="text-xs text-navy/70">{cat.count} منتج</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
