import Link from "next/link";
import { products } from "@/lib/products";
import { sections, sectionOf } from "@/lib/taxonomy";

// نسخ 400 بكسل من صور الكروت (اترفعت كملفات منفصلة) عشان المتصفح ينزّل الأصغر المناسب.
const card400: Record<string, string> = {
  "/img/branded/1-almany-1.webp": "/img/branded/6-1-almany-1-400.webp",
  "/img/branded/355-plumas-1.webp": "/img/branded/7-355-plumas-1-400.webp",
  "/img/branded/223-marriott-22-1.webp": "/img/branded/8-223-marriott-22-1-400.webp",
  "/img/branded/257-medi-pedic-1.webp": "/img/branded/9-257-medi-pedic-1-400.webp",
  "/img/branded/253-mattresses-toppers-1.webp": "/img/branded/10-253-mattresses-toppers-1-400.webp",
  "/img/branded/156-fiber-pillow-1.webp": "/img/branded/11-156-fiber-pillow-1-400.webp",
  "/img/branded/290-microfiber-pillow-1.webp": "/img/branded/12-290-microfiber-pillow-1-400.webp",
  "/img/branded/273-memory-contour-pillow-1.webp": "/img/branded/13-273-memory-contour-pillow-1-400.webp",
  "/img/branded/189-janssen-waterproof-protector-1.webp": "/img/branded/14-189-janssen-waterproof-protector-1-400.webp",
};

export default function Categories() {
  const cards = sections.map((s) => {
    const items = products.filter((p) => sectionOf(p) === s.slug);
    const withImage = items.find((p) => p.images && p.images.length);
    return { ...s, count: items.length, image: withImage ? withImage.images[0] : null };
  });
  return (
    <section className="container-app py-14">
      <div className="mb-8 text-center">
        <h2 className="section-title">تسوق حسب القسم</h2>
        <p className="mt-2 text-navy/60">كل اللي يخص نومتك في مكان واحد</p>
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
                  srcSet={card400[cat.image] ? `${card400[cat.image]} 400w, ${cat.image} 800w` : undefined}
                  sizes="(min-width: 1024px) 380px, 50vw"
                  alt={cat.name}
                  className="h-full w-full object-cover transition group-hover:scale-105"
                  loading="lazy"
                />
              ) : null}
            </span>
            <span className="flex flex-1 flex-col gap-1 p-4 text-center">
              <span className="font-extrabold text-navy">{cat.name}</span>
              <span className="text-xs text-navy/50">{cat.count} منتج</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
