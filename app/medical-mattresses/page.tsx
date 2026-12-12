import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { products } from "@/lib/products";
import { getProductBrand } from "@/lib/brands";
import { absUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "مراتب طبية",
  description: "كل الموديلات اللي الكتالوج بيسجلها أو بيسميها «طبي» عند أبو عرب للمراتب في مدينة نصر: نوع السوست والارتفاعات والمقاسات المسجلة لكل موديل.",
  alternates: { canonical: "/medical-mattresses" },
};

function isMedical(p: (typeof products)[number]) {
  if (p.category !== "mattresses") return false;
  const blob = [p.name, p.shortDescription, ...p.specs.map((s) => `${s.label} ${s.value}`)].join(" ");
  return /طبي(?!ع)/.test(blob);
}

const medicalDisplayNames: Record<string, string> = {
  "marriott-17": "مرتبة يانسن ماريوت 17 - بدون سوست",
  "marriott-22": "مرتبة يانسن ماريوت 22 - بدون سوست",
  "marriott-cotton-17": "مرتبة يانسن ماريوت قطن 17 - بدون سوست",
  "marriott-cotton-22": "مرتبة يانسن ماريوت قطن 22 - بدون سوست",
};

const medicalDisplayImages: Record<string, string> = {
  "marriott-17": "/img/branded/1-marriott-spacing-220.webp",
  "marriott-cotton-17": "/img/branded/2-marriott-spacing-226.webp",
  "marriott-cotton-22": "/img/branded/3-marriott-spacing-230.webp",
};

export default function MedicalPage() {
  const items = products.filter(isMedical).map((product) => {
    const name = medicalDisplayNames[product.slug];
    const image = medicalDisplayImages[product.slug];
    if (!name && !image) return product;
    return {
      ...product,
      name: name ?? product.name,
      images: image ? [image, ...product.images.slice(1)] : product.images,
    };
  });
  const brandOrder = ["يانسن", "تاكي", "انجلندر", "فوربد", "وندر لاند"];
  const groups = brandOrder
    .map((name) => ({ name, items: items.filter((p) => (getProductBrand(p.name)?.name ?? "") === name) }))
    .filter((g) => g.items.length);
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: absUrl("/") },
      { "@type": "ListItem", position: 2, name: "المتجر", item: absUrl("/shop") },
      { "@type": "ListItem", position: 3, name: "مراتب طبية", item: absUrl("/medical-mattresses") },
    ],
  };
  return (
    <>
      <Header />
      <main className="container-app py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
        <nav className="mb-6 text-sm text-navy/60" aria-label="مسار التنقل">
          <Link href="/" className="hover:underline">الرئيسية</Link>
          <span className="mx-2">/</span>
          <Link href="/shop" className="hover:underline">المتجر</Link>
          <span className="mx-2">/</span>
          <span>مراتب طبية</span>
        </nav>
        <h1 className="section-title mb-3">مراتب طبية</h1>
        <p className="mx-auto mb-8 max-w-3xl text-center leading-8 text-navy/70">
          {items.length} موديل من {groups.length} ماركات، ودي الموديلات اللي الكتالوج بيسجلها أو بيسميها «طبي».
          تحت كل موديل نوع السوست والارتفاعات والمقاسات زي ما هي مسجلة في الكتالوج بالظبط. الصفحة دي بتعرض بيانات الكتالوج، ومفيش فيها أي وعد طبي أو علاجي.
        </p>
        <div className="mb-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        {groups.map((g) => (
          <section key={g.name} className="mb-10">
            <h2 className="mb-4 text-xl font-extrabold text-navy">{g.name} ({g.items.length})</h2>
            <div className="space-y-4">
              {g.items.map((p) => (
                <div key={p.id} className="rounded-2xl bg-navy/5 p-6">
                  <h3 className="mb-3 text-lg font-extrabold text-navy">
                    <Link href={`/product/${p.slug}`} className="hover:underline">{p.name}</Link>
                  </h3>
                  <dl className="grid gap-2 text-sm text-navy/75 sm:grid-cols-2">
                    <div className="flex gap-2">
                      <dt className="font-bold">نوع السوست:</dt>
                      <dd>{p.springType ?? "غير مسجل في الكتالوج"}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="font-bold">المقاسات:</dt>
                      <dd>{p.sizes.map((s) => s.label).join("، ")}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="font-bold">الارتفاعات:</dt>
                      <dd>{p.heights.map((h) => h.label).join("، ")}</dd>
                    </div>
                    {p.specs.filter((s) => s.label !== "الماركة" && s.label !== "عدد الاختيارات").map((s) => (
                      <div key={s.label} className="flex gap-2">
                        <dt className="font-bold">{s.label}:</dt>
                        <dd>{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </section>
        ))}
        <p className="mt-10 text-center text-sm text-navy/60">
          للاستفسار عن أي موديل قبل الطلب: <Link href="/contact" className="font-bold text-[#85691a] underline underline-offset-4">تواصل معنا</Link>
          {" "}— أو شوف <Link href="/shop" className="font-bold text-[#85691a] underline underline-offset-4">كل المراتب</Link>.
        </p>
      </main>
      <Footer />
    </>
  );
}
