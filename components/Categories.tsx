import Link from "next/link";
import { products } from "@/lib/products";
import { sections, sectionOf } from "@/lib/taxonomy";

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
                <img src={cat.image} alt={cat.name} className="h-full w-full object-cover transition group-hover:scale-105" loading="lazy" />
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
