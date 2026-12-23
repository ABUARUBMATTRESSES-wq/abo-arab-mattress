"use client";

import { useState } from "react";
import Link from "next/link";
import { formatPrice, products } from "@/lib/products";
import { productImageAtWidth } from "@/lib/product-images";
import { siteConfig } from "@/lib/config";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/types";

// «بيتاخد معاها»: اقتراح من الكتالوج نفسه، بزرار واحد بيضيف المقترحات للسلة.
// السعر المعروض هو سعر الكتالوج كما هو، ومفيش أي خصم أو سعر محسوب هنا.
// النوع بيتحدد من نوع المرتبة: بوكيت → ميكرو فايبر + ميموري فوم · متصلة/طبي → فايبر + طبقة تطرية.
export type AddOnKind = "pocket" | "connected" | "medical" | "none";

function priced(category: Product["category"]): Product[] {
  return products
    .filter((p) => p.category === category && p.variantPrices.length > 0 && p.sizes.length > 0 && p.heights.length > 0)
    .slice()
    .sort((a, b) => a.variantPrices[0].price - b.variantPrices[0].price);
}

const protectorList = priced("protectors");
const pillowList = priced("pillows");
const topperList = priced("toppers");
// التطريه المقترحة: ميموري فوم وندر لاند بس — وبتظهر مع الطبي والسوست المتصلة فقط
const memoryTopper = topperList.filter((p) => /ميموري/.test(p.name) && /وندر لاند/.test(p.name));

const microfiberPillows = pillowList.filter((p) => /ميكرو\s*فيبر/.test(p.name));
const memoryPillows = pillowList.filter((p) => /ميموري/.test(p.name));
const fiberPillows = pillowList.filter((p) => /فايبر/.test(p.name) && !/ميكرو/.test(p.name));

// كل نوع بيتحدد بقايمة المنتجات اللي تناسبه؛ والترتيب هو ترتيب العرض
function listsFor(kind?: AddOnKind): Product[][] {
  if (kind === "none") return [];
  // بوكيت: مخدة ميكرو فايبر + مخدة ميموري فوم، ومن غير تطريه
  if (kind === "pocket") return [microfiberPillows, memoryPillows];
  // طبي + سوست متصلة: مخدة فيبر + تطريه ميموري فوم وندر لاند
  if (kind === "connected" || kind === "medical") return [fiberPillows, memoryTopper];
  return [protectorList, pillowList];
}

function firstVariant(p: Product) {
  const v = p.variantPrices[0];
  const size = p.sizes.find((s) => s.id === v.sizeId) ?? p.sizes[0];
  const height = p.heights.find((h) => h.id === v.heightId) ?? p.heights[0];
  return { variant: v, size, height };
}

export default function AddOnsBlock({ compact = false, excludeIds = [], kind }: { compact?: boolean; excludeIds?: string[]; kind?: AddOnKind }) {
  const { addItem, items } = useCart();
  const [added, setAdded] = useState(false);

  // مفيش اقتراح للمنتج اللي العميل واقف عليه ولا لأي حاجة في السلة أصلًا
  const excluded = new Set([...excludeIds, ...items.map((item) => item.productId)]);
  const picks = listsFor(kind)
    .map((list) => list.find((p) => !excluded.has(p.id)) ?? null)
    .filter((p): p is Product => Boolean(p));
  if (picks.length === 0) return null;

  const total = picks.reduce((sum, p) => sum + firstVariant(p).variant.price, 0);

  const addBoth = () => {
    picks.forEach((p) => {
      const { variant, size, height } = firstVariant(p);
      addItem({
        productId: p.id,
        category: p.category,
        productName: p.name,
        slug: p.slug,
        image: p.images[0],
        sizeLabel: size.label,
        heightLabel: height.label,
        sizeId: size.id,
        heightId: height.id,
        unitPrice: variant.price,
        originalUnitPrice: variant.originalPrice,
        quantity: 1,
      });
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  return (
    <section className={compact ? "mt-6 rounded-2xl border border-navy/10 p-4" : "mt-6 rounded-2xl bg-navy/5 p-4 sm:p-5"}>
      <h2 className="mb-3 text-base font-extrabold text-navy">بيتاخد معاها</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {picks.map((p) => {
          const { variant } = firstVariant(p);
          return (
            <Link
              key={p.id}
              href={`/product/${p.slug}`}
              className="flex items-center gap-3 rounded-xl bg-white p-2.5 shadow-sm"
            >
              <img
                src={productImageAtWidth(p.images[0], 200)}
                alt={p.name}
                width={64}
                height={64}
                loading="lazy"
                decoding="async"
                className="h-16 w-16 shrink-0 rounded-lg object-cover"
              />
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-bold text-navy">{p.name}</span>
                <span className="block text-[13px] font-extrabold text-[#85691a]">
                  {formatPrice(variant.price)} {siteConfig.currency}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
      <button
        type="button"
        onClick={addBoth}
        className="mt-3 min-h-11 w-full rounded-full border border-[#85691a] px-4 py-2.5 text-sm font-extrabold text-[#85691a] transition hover:bg-[#85691a] hover:text-white"
      >
        {picks.length === 1 ? "ضيفه للسلة" : "ضيف الاتنين للسلة"} — {formatPrice(total)} {siteConfig.currency}
      </button>
      {added && (
        <p className="mt-2 text-center text-[12px] font-bold text-emerald-700" aria-live="polite">
          اتضافت للسلة. <Link href="/cart" className="underline underline-offset-4">اعرض السلة</Link>
        </p>
      )}
    </section>
  );
}
