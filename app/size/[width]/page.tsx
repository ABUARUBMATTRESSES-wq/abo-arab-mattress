import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { products } from "@/lib/products";
import { getProductBrand } from "@/lib/brands";
import { absUrl } from "@/lib/seo";

const WIDTHS = [80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200];

type SizeItem = {
  product: (typeof products)[number];
  minPrice: number;
  maxPrice: number;
  lengths: number[];
};

function itemsForWidth(width: number): SizeItem[] {
  const out: SizeItem[] = [];
  for (const p of products) {
    if (p.category !== "mattresses") continue;
    const sizes = p.sizes.filter((s) => s.widthCm === width);
    if (!sizes.length) continue;
    const ids = new Set(sizes.map((s) => s.id));
    const prices = p.variantPrices.filter((v) => ids.has(v.sizeId) && v.price > 0).map((v) => v.price);
    if (!prices.length) continue;
    const lengths = Array.from(new Set(sizes.map((s) => s.lengthCm).filter((n): n is number => typeof n === "number"))).sort((a, b) => a - b);
    out.push({ product: p, minPrice: Math.min(...prices), maxPrice: Math.max(...prices), lengths });
  }
  return out.sort((a, b) => a.minPrice - b.minPrice);
}

export function generateStaticParams() {
  return WIDTHS.map((w) => ({ width: String(w) }));
}

export function generateMetadata({ params }: { params: { width: string } }): Metadata {
  const width = Number(params.width);
  const items = itemsForWidth(width);
  if (!items.length) return {};
  const lengths = Array.from(new Set(items.flatMap((i) => i.lengths))).sort((a, b) => a - b);
  const path = `/size/${width}`;
  return {
    title: `مراتب مقاس ${width} سم`,
    description: `${items.length} موديل مرتبة متاحين بعرض ${width} سم عند أبو عرب للمراتب في مدينة نصر، بأطوال ${lengths.join(" و")} سم، والأسعار حسب اختيار الارتفاع.`,
    alternates: { canonical: path },
    openGraph: { title: `مراتب مقاس ${width} سم | أبوعرب للمراتب مدينة نصر`, description: `موديلات المراتب المتاحة بعرض ${width} سم.`, url: absUrl(path) },
  };
}

export default function SizePage({ params }: { params: { width: string } }) {
  const width = Number(params.width);
  if (!WIDTHS.includes(width)) notFound();
  const items = itemsForWidth(width);
  if (!items.length) notFound();
  const lengths = Array.from(new Set(items.flatMap((i) => i.lengths))).sort((a, b) => a - b);
  const brandNames = Array.from(new Set(items.map((i) => getProductBrand(i.product.name)?.name).filter((n): n is string => Boolean(n))));
  const path = `/size/${width}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `مراتب مقاس ${width} سم`,
    url: absUrl(path),
    numberOfItems: items.length,
    itemListElement: items.slice(0, 30).map((i, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: absUrl(`/product/${i.product.slug}`),
      name: i.product.name,
    })),
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: absUrl("/") },
      { "@type": "ListItem", position: 2, name: "المتجر", item: absUrl("/shop") },
      { "@type": "ListItem", position: 3, name: `مقاس ${width} سم`, item: absUrl(path) },
    ],
  };
  return (
    <>
      <Header />
      <main className="container-app py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }} />
        <nav className="mb-6 text-sm text-navy/70" aria-label="مسار التنقل">
          <Link href="/" className="hover:underline">الرئيسية</Link>
          <span className="mx-2">/</span>
          <Link href="/shop" className="hover:underline">المتجر</Link>
          <span className="mx-2">/</span>
          <span>مقاس {width} سم</span>
        </nav>
        <h1 className="section-title mb-3">مراتب مقاس {width} سم</h1>
        <p className="mx-auto mb-8 max-w-2xl text-center leading-8 text-navy/70">
          {items.length} موديل مرتبة متاحين بعرض {width} سم{lengths.length ? ` وبأطوال ${lengths.join(" و")} سم` : ""}
          {brandNames.length ? `، من ${brandNames.join(" و")}` : ""}. السعر بيتغير حسب المقاس والارتفاع اللي تختاره.
        </p>
        <div className="mb-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {items.map((i) => <ProductCard key={i.product.id} product={i.product} compact />)}
        </div>
        <section className="mb-10 rounded-2xl bg-navy/5 p-6">
          <h2 className="mb-3 text-lg font-extrabold text-navy">مقاسات تانية</h2>
          <div className="flex flex-wrap gap-2">
            {WIDTHS.filter((w) => w !== width).map((w) => (
              <Link key={w} href={`/size/${w}`} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-navy shadow-sm hover:bg-[#85691a] hover:text-white">
                {w} سم
              </Link>
            ))}
          </div>
        </section>
        <p className="text-center text-sm text-navy/70">
          محتاج تعرف تقيس سريرك؟ <Link href="/size-guide" className="font-bold text-[#85691a] underline underline-offset-4">دليل المقاسات</Link>
          {" "}— أو شوف <Link href="/shop" className="font-bold text-[#85691a] underline underline-offset-4">كل المراتب</Link>.
        </p>
      </main>
      <Footer />
    </>
  );
}
