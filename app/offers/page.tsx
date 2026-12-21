import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { arabicDigits } from "@/lib/catalog-helpers";
import { products, getDefaultVariant } from "@/lib/products";
import { formatPrice } from "@/lib/catalog-helpers";
import { isPromoActive, promoCategoryFor } from "@/lib/promotions";
import { siteConfig } from "@/lib/config";
import { productImageAtWidth, productImageSrcSet } from "@/lib/product-images";

export const metadata: Metadata = {
  title: `عروض الشتاء | ${siteConfig.brandNameAr}`,
  description: "عروض الشتاء على مراتب ومخدات وطبقات تطرية مختارة من أبو عرب.",
  alternates: { canonical: "/offers" },
};

type Item = {
  slug: string;
  name: string;
  image: string;
  sizeLabel: string;
  price: number;
  originalPrice: number;
  rate: number;
};

const sections: { title: string; category: string }[] = [
  { title: "مراتب", category: "mattresses" },
  { title: "مخدات", category: "pillows" },
  { title: "طبقات تطرية", category: "toppers" },
];

function buildSection(category: string): Item[] {
  const items: Item[] = [];
  for (const p of products) {
    if (p.category !== category) continue;
    const promo = promoCategoryFor(p);
    if (!promo) continue;
    const variant = getDefaultVariant(p);
    if (!variant || variant.price <= 0 || variant.originalPrice <= variant.price) continue;
    const size = p.sizes.find((s) => s.id === variant.sizeId);
    const height = p.heights.find((h) => h.id === variant.heightId);
    // المقاس الحقيقي بالسنتيمتر؛ «قياسي» مش مقاس فبيتكتب «مقاس واحد» مرة واحدة
    const sizeText = size && size.widthCm && size.lengthCm ? `${size.widthCm} × ${size.lengthCm} سم` : size?.label && size.label !== "قياسي" ? size.label : "";
    const heightText = height?.label && height.label !== "قياسي" ? height.label : "";
    const sizeLabel = [sizeText, heightText].filter(Boolean).join(" / ") || "مقاس واحد";
    items.push({
      slug: p.slug,
      name: p.name,
      image: p.images[0],
      sizeLabel: arabicDigits(sizeLabel),
      price: variant.price,
      originalPrice: variant.originalPrice,
      rate: promo.rate,
    });
  }
  return items.sort((a, b) => b.rate - a.rate || a.price - b.price);
}

function ProductTile({ item }: { item: Item }) {
  const href = `/product/${item.slug}`;
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-navy/10 bg-white">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-white">
        <img
          src={productImageAtWidth(item.image, 400)}
          srcSet={productImageSrcSet(item.image)}
          sizes="(min-width: 1024px) 240px, 45vw"
          alt={item.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <Link href={href} className="text-sm font-extrabold leading-6 text-navy hover:text-gold-dark">
          {item.name}
        </Link>
        {item.sizeLabel && <p className="text-xs text-navy/70">{item.sizeLabel}</p>}
        <p className="mt-1 flex items-baseline gap-1.5 whitespace-nowrap">
          <span className="text-sm font-extrabold text-navy sm:text-base">
            {formatPrice(item.price)} {siteConfig.currency}
          </span>
          <span className="text-[11px] text-navy/70 line-through decoration-navy/50">{formatPrice(item.originalPrice)}</span>
        </p>
        <span className="badge-gold mt-1 self-start text-[11px]">خصم {item.rate.toLocaleString("ar-EG")}٪</span>
        <Link
          href={href}
          className="mt-2 inline-flex min-h-11 items-center justify-center rounded-lg bg-navy px-3 py-2.5 text-xs font-bold text-gold transition hover:bg-navy/90"
        >
          شوف المقاسات
        </Link>
      </div>
    </div>
  );
}

export default function OffersPage() {
  const active = isPromoActive();
  const groups = active ? sections.map((s) => ({ ...s, items: buildSection(s.category) })) : [];

  return (
    <>
      <Header />
      <main className="pb-14">
        <section className="border-b border-navy/10 bg-paper">
          <div className="container-app py-6 sm:py-8">
            <h1 className="text-xl font-extrabold leading-snug text-navy sm:text-2xl">
              {active ? "عروض الشتاء" : "مفيش عرض شغال حالياً"}
            </h1>
            <p className="mt-1 text-sm text-navy/70">
              {active
                ? "السعر بعد الخصم بيظهر على كل مقاس، والسعر القديم مشطوب جنبه."
                : "أول ما ينزل عرض جديد هتلاقيه هنا."}
            </p>
          </div>
        </section>

        {active &&
          groups.map((group) => (
            <section key={group.title} className="container-app pt-8">
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-extrabold text-navy sm:text-xl">{group.title}</h2>
                <span className="text-xs font-bold text-navy/70">
                  {group.items.length > 0
                    ? `${group.items.length.toLocaleString("ar-EG")} منتج`
                    : "مفيش خصم في العرض ده"}
                </span>
              </div>
              {group.items.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {group.items.map((item) => (
                    <ProductTile key={item.slug} item={item} />
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-navy/10 bg-white p-4 text-sm text-navy/70">
                  مفيش خصم على {group.title} في عرض آخر السنة.
                </p>
              )}
            </section>
          ))}
      </main>
      <Footer />
    </>
  );
}
