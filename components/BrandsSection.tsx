import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { brands } from "@/lib/brands";

// أبعاد الشعارات الأصلية (لتثبيت المساحة قبل التحميل)
const logoSize: Record<string, { w: number; h: number }> = {
  "/brands/3-taki.webp": { w: 376, h: 126 },
  "/brands/1-1-forbed.webp": { w: 200, h: 136 },
  "/brands/2-janssen.webp": { w: 240, h: 72 },
  "/brands/4-englander.webp": { w: 376, h: 196 },
  "/brands/5-wonderland.webp": { w: 376, h: 91 },
  "/brands/6-sleep-high.svg": { w: 600, h: 208 },
  "/brands/7-drom.webp": { w: 320, h: 70 },
};

export default function BrandsSection() {
  return (
    <section className="border-y border-navy/10 bg-white py-14 sm:py-16">
      <div className="container-app">
        <div className="mb-8">
          <p className="section-kicker">الماركات</p>
          <h2 className="section-title mt-2">تسوق حسب الماركة</h2>
          <p className="section-sub">اختار ماركتك المفضلة أو تصفح كل الماركات</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/brand/${brand.id}`}
              className="group flex flex-col items-center gap-3 rounded-2xl border border-navy/10 bg-white px-4 py-6 text-center transition hover:border-gold"
            >
              <span className="flex h-14 w-full items-center justify-center">
                <img
                  src={brand.logo}
                  alt={`شعار ${brand.name}`}
                  width={logoSize[brand.logo]?.w}
                  height={logoSize[brand.logo]?.h}
                  className="max-h-12 w-auto max-w-full object-contain"
                  loading="lazy"
                />
              </span>
              <span className="text-sm font-extrabold text-navy">{brand.name}</span>
            </Link>
          ))}
          <Link
            href="/shop"
            className="group flex flex-col items-center gap-3 rounded-2xl border border-navy/10 bg-white px-4 py-6 text-center transition hover:border-gold"
          >
            <span className="flex h-14 w-full items-center justify-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F6F1E6] text-gold-dark">
                <LayoutGrid size={22} />
              </span>
            </span>
            <span className="text-sm font-extrabold text-navy">كل الماركات</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
