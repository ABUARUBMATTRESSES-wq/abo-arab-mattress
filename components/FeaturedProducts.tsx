import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getFeaturedProducts } from "@/lib/products";
import ProductCard from "./ProductCard";

export default function FeaturedProducts() {
  const featured = getFeaturedProducts();

  return (
    <section className="py-14 sm:py-16">
      <div className="container-app">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="section-kicker">مختارة لك</p>
            <h2 className="section-title mt-2">منتجات مختارة</h2>
            <p className="section-sub">تصفح مجموعة من المراتب والمخدات وواقي المرتبة وطبقات التطرية</p>
          </div>
          <Link href="/shop" className="hidden items-center gap-1.5 text-sm font-bold text-navy transition hover:text-gold-dark sm:flex">
            كل المنتجات <ArrowLeft size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <Link href="/shop" className="btn-outline mt-8 flex w-full items-center justify-center gap-2 sm:hidden">
          كل المنتجات <ArrowLeft size={18} />
        </Link>
      </div>
    </section>
  );
}
