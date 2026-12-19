import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { products } from "@/lib/products";
import { sections, sectionOf } from "@/lib/taxonomy";
import { versionedImage } from "@/lib/product-images";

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
    <section className="container-app py-14 sm:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="section-kicker">الأقسام</p>
          <h2 className="section-title mt-2">تسوق حسب القسم</h2>
          <p className="section-sub">كل اللي يخص نومتك في مكان واحد</p>
        </div>
        <Link href="/shop" className="hidden items-center gap-1.5 text-sm font-bold text-navy transition hover:text-gold-dark sm:flex">
          كل المنتجات <ArrowLeft size={16} />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cards.map((cat) => (
          <Link
            key={cat.slug}
            href={`/shop?section=${cat.slug}`}
            className="group overflow-hidden rounded-2xl border border-navy/10 bg-white transition hover:border-gold"
          >
            <span className="block aspect-[4/3] overflow-hidden bg-white">
              {cat.image ? (
                <img
                  src={versionedImage(cat.image)}
                  srcSet={`${versionedImage(cat.image.replace(".webp", "-400.webp"))} 400w, ${versionedImage(cat.image)} 800w`}
                  sizes="(min-width: 1024px) 380px, 50vw"
                  alt={cat.name}
                  className={`h-full w-full ${sectionImages[cat.slug] ? "object-contain" : "object-cover"} transition duration-500 group-hover:scale-[1.03]`}
                  loading="lazy"
                />
              ) : null}
            </span>
            <span className="flex items-center justify-between gap-2 border-t border-navy/[0.07] px-4 py-3">
              <span className="text-[15px] font-extrabold text-navy">{cat.name}</span>
              <span className="shrink-0 text-xs font-bold text-navy/70">{cat.count} منتج</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
