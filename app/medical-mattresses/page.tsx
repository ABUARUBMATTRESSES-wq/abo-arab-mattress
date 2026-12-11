import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { products } from "@/lib/products";
import { absUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "مراتب طبية",
  description: "الموديلات اللي في الكتالوج باسم «طبي» عند أبو عرب للمراتب في مدينة نصر: نوع السوست والارتفاعات والمقاسات المتاحة لكل موديل.",
  alternates: { canonical: "/medical-mattresses" },
};

export default function MedicalPage() {
  const items = products.filter((p) => p.category === "mattresses" && p.name.includes("طبي"));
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
        <p className="mx-auto mb-8 max-w-2xl text-center leading-8 text-navy/70">
          دي الموديلات اللي بنسوّقها في الكتالوج باسم «طبي». تحت كل موديل نوع السوست والارتفاعات والمقاسات المتاحة، زي ما هي مسجلة في الكتالوج.
        </p>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        <section className="mt-10 space-y-6">
          {items.map((p) => (
            <div key={p.id} className="rounded-2xl bg-navy/5 p-6">
              <h2 className="mb-3 text-lg font-extrabold text-navy">
                <Link href={`/product/${p.slug}`} className="hover:underline">{p.name}</Link>
              </h2>
              <dl className="grid gap-2 text-sm text-navy/75 sm:grid-cols-2">
                {p.specs.map((s) => (
                  <div key={s.label} className="flex gap-2">
                    <dt className="font-bold">{s.label}:</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
                <div className="flex gap-2">
                  <dt className="font-bold">المقاسات:</dt>
                  <dd>{p.sizes.map((s) => s.label).join("، ")}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-bold">الارتفاعات:</dt>
                  <dd>{p.heights.map((h) => h.label).join("، ")}</dd>
                </div>
              </dl>
            </div>
          ))}
        </section>
        <p className="mt-10 text-center text-sm text-navy/60">
          للاستفسار عن أي موديل قبل الطلب: <Link href="/contact" className="font-bold text-[#85691a] underline underline-offset-4">تواصل معنا</Link>
          {" "}— أو شوف <Link href="/shop" className="font-bold text-[#85691a] underline underline-offset-4">كل المراتب</Link>.
        </p>
      </main>
      <Footer />
    </>
  );
}
