import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { products } from "@/lib/products";
import { formatPrice } from "@/lib/catalog-helpers";
import { isPromoActive, promoCategories, promoCategoryFor } from "@/lib/promotions";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: `عروض آخر السنة | ${siteConfig.brandNameAr}`,
  description: "خصومات آخر السنة على مراتب ومخدات مختارة من أبو عرب، لحد ٧ يناير ٢٠٢٧.",
  alternates: { canonical: "/offers" },
};

type Card = {
  id: string;
  title: string;
  rate: number;
  scope: string;
  shopHref: string;
  count: number;
  minPrice: number;
};

function buildCards(): Card[] {
  const cards: Card[] = [];
  for (const cat of promoCategories) {
    const items = products.filter((p) => promoCategoryFor(p)?.id === cat.id);
    if (!items.length) continue;
    const prices = items.flatMap((p) => p.variantPrices.map((v) => v.price)).filter((n) => n > 0);
    cards.push({
      id: cat.id,
      title: cat.title,
      rate: cat.rate,
      scope: cat.scope,
      shopHref: cat.shopHref,
      count: items.length,
      minPrice: prices.length ? Math.min(...prices) : 0,
    });
  }
  return cards.sort((a, b) => b.rate - a.rate || b.count - a.count);
}

export default function OffersPage() {
  const active = isPromoActive();
  const cards = active ? buildCards() : [];

  return (
    <>
      <Header />
      <main>
        <section className="bg-navy py-10 text-white sm:py-14">
          <div className="container-app">
            <p className="mb-2 text-sm font-bold text-gold">حملة آخر السنة</p>
            <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">
              {active ? "خصومات لحد ٧ يناير على مراتب ومخدات مختارة" : "مفيش عروض شغالة دلوقتي"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
              {active
                ? "خصومات على فئات مختارة من المراتب والمخدات، سارية لحد ٧ يناير ٢٠٢٧. السعر بعد الخصم ظاهر على صفحة كل منتج، والسعر القديم مشطوب جنبه."
                : "تابع صفحة العروض، أول ما ينزل عرض جديد هتلاقيه هنا."}
            </p>
          </div>
        </section>

        {active && (
          <section className="container-app py-8 sm:py-12">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((c) => (
                <div key={c.id} className="flex flex-col rounded-2xl border border-navy/10 bg-white p-5 shadow-sm">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold text-navy sm:text-lg">{c.title}</h2>
                    <span className="badge-gold shrink-0">خصم {c.rate.toLocaleString("ar-EG")}٪</span>
                  </div>
                  <p className="mb-4 text-sm leading-6 text-navy/70">{c.scope}</p>
                  <p className="mb-4 text-sm font-bold text-navy/80">
                    {c.count.toLocaleString("ar-EG")} موديل
                    {c.minPrice > 0 && (
                      <>
                        {" · "}من {formatPrice(c.minPrice)} {siteConfig.currency}
                      </>
                    )}
                  </p>
                  <Link
                    href={c.shopHref}
                    className="mt-auto inline-flex items-center justify-center rounded-xl bg-navy px-4 py-2.5 text-sm font-bold text-gold transition hover:bg-navy/90"
                  >
                    شوف المنتجات
                  </Link>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-2xl bg-navy/5 p-5 text-sm leading-7 text-navy/80">
              <p className="font-bold text-navy">ملاحظات على العرض</p>
              <ul className="mt-2 list-inside list-disc space-y-1">
                <li>الخصم بيتطبق على السعر المعروض للمنتج بكل مقاساته وارتفاعاته، والسعر الأصلي مشطوب جنبه.</li>
                <li>العرض ساري لحد ٧ يناير ٢٠٢٧.</li>
                <li>المنتجات اللي مش داخلة في العرض بتفضل بسعرها العادي.</li>
              </ul>
            </div>

            <div className="mt-8 text-center">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center rounded-xl bg-gold px-6 py-3 text-sm font-extrabold text-navy transition hover:bg-gold/90"
              >
                اتفرج على كل المتجر
              </Link>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
