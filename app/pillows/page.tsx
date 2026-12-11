import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { products } from "@/lib/products";
import { absUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "مخدات وخداديات",
  description: "مخدات وخداديات بمقاسات وأوزان مختلفة وأسعار حسب المقاس، من أبو عرب للمراتب في مدينة نصر.",
  alternates: { canonical: "/pillows" },
};

export default function PillowsPage() {
  const items = products.filter((p) => p.category === "pillows");
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: absUrl("/") },
      { "@type": "ListItem", position: 2, name: "الإكسسوارات", item: absUrl("/accessories") },
      { "@type": "ListItem", position: 3, name: "مخدات", item: absUrl("/pillows") },
    ],
  };
  return (
    <>
      <Header />
      <main className="container-app py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }} />
        <nav className="mb-6 text-sm text-navy/60" aria-label="مسار التنقل">
          <Link href="/" className="hover:underline">الرئيسية</Link>
          <span className="mx-2">/</span>
          <Link href="/accessories" className="hover:underline">الإكسسوارات</Link>
          <span className="mx-2">/</span>
          <span>مخدات</span>
        </nav>
        <h1 className="section-title mb-3">مخدات وخداديات</h1>
        <p className="mx-auto mb-8 max-w-2xl text-center leading-8 text-navy/70">
          {items.length} مخدة وخدادية متاحة بمقاسات وأوزان مختلفة، والسعر بيتغير حسب المقاس.
        </p>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        <p className="mt-10 text-center text-sm text-navy/60">
          شوف كمان <Link href="/toppers" className="font-bold text-[#85691a] underline underline-offset-4">طبقات التطرية</Link>
          {" "}و<Link href="/accessories" className="font-bold text-[#85691a] underline underline-offset-4">كل الإكسسوارات</Link>.
        </p>
      </main>
      <Footer />
    </>
  );
}
