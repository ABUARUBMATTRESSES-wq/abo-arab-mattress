"use client";

import Link from "next/link";
import { Star, Scale } from "lucide-react";
import { Product } from "@/lib/types";
import { getDefaultVariant, arabicDigits } from "@/lib/catalog-helpers";
import { getCardSummary } from "@/lib/card-summary";
import PriceTag from "./PriceTag";
import { productImageAtWidth, productImageSrcSet } from "@/lib/product-images";
import { constructionClassLabels, getConstructionClass } from "@/lib/brands";

export default function ProductCard({
  product,
  compareMode = false,
  isComparing = false,
  onToggleCompare,
  eager = false,
  compact = false,
}: {
  product: Product;
  compareMode?: boolean;
  isComparing?: boolean;
  onToggleCompare?: (id: string) => void;
  eager?: boolean;
  compact?: boolean;
}) {
  const defaultVariant = getDefaultVariant(product);
  // نطاق السعر من نفس بيانات المتغيرات الموجودة (مفيش رقم محسوب)
  const prices = product.variantPrices.map((v) => v.price).filter((n) => n > 0);
  const priceRange = prices.length > 1 && Math.min(...prices) !== Math.max(...prices)
    ? { min: Math.min(...prices), max: Math.max(...prices) }
    : null;
  // ملخص الكارت من readable-description الخاص بالمنتج نفسه، بدون اختراع مواصفات.
  const cardSummary = getCardSummary(product);

  // كارت مضغوط لصفحات المقاسات: سطر واحد بس — الارتفاع ونوع السوست والسعر.
  if (compact) {
    const heightLabel = defaultVariant
      ? product.heights.find((h) => h.id === defaultVariant.heightId)?.label
      : product.heights[0]?.label;
    const cls = getConstructionClass(product);
    const springLabel = cls ? constructionClassLabels[cls] : product.springType;
    const line = [heightLabel ? arabicDigits(heightLabel) : null, springLabel].filter(Boolean).join(" · ");
    return (
      <Link
        href={`/product/${product.slug}`}
        className="group flex flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white transition hover:border-gold"
      >
        <span className="block aspect-[4/3] overflow-hidden bg-white">
          <img
            src={productImageAtWidth(product.images[0], 640)}
            srcSet={productImageSrcSet(product.images[0])}
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 50vw"
            alt={product.name}
            width={1000}
            height={750}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover object-bottom transition duration-500 group-hover:scale-[1.03]"
          />
        </span>
        <span className="flex flex-1 flex-col gap-1 border-t border-navy/[0.07] p-3.5">
          <span className="line-clamp-2 text-[14px] font-extrabold leading-6 text-navy">{product.name}</span>
          <span className="mt-auto flex items-center justify-between gap-1.5 pt-1 text-[11px]">
            <span className="min-w-0 text-navy/70">{line}</span>
            {defaultVariant && (
              <span className="shrink-0 font-extrabold text-navy">
                {defaultVariant.price.toLocaleString("ar-EG")} ج.م
              </span>
            )}
          </span>
        </span>
      </Link>
    );
  }

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white transition hover:border-gold">
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-white">
        <img
          src={productImageAtWidth(product.images[0], 640)}
          srcSet={productImageSrcSet(product.images[0])}
          sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 50vw"
          alt={product.name}
          width={1000}
          height={750}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover object-bottom transition duration-500 group-hover:scale-[1.03]"
        />
        {compareMode && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleCompare?.(product.id);
            }}
            className={`absolute top-2.5 left-2.5 flex h-9 w-9 items-center justify-center rounded-full border transition ${
              isComparing ? "border-navy bg-navy text-white" : "border-navy/10 bg-white/95 text-navy/70"
            }`}
            aria-label="إضافة للمقارنة"
          >
            <Scale size={16} />
          </button>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 border-t border-navy/[0.07] p-3.5 sm:p-4">
        {product.isNew && <span className="text-[11px] font-extrabold text-gold-dark">جديد</span>}
        <Link href={`/product/${product.slug}`} className="flex min-h-[44px] items-center">
          <h2 className="line-clamp-2 text-[14px] font-extrabold leading-6 text-navy sm:text-[15px]">{product.name}</h2>
        </Link>
        {cardSummary && cardSummary !== product.name && (
          <p className="line-clamp-2 text-[12px] leading-5 text-navy/70 sm:text-[13px]">{cardSummary}</p>
        )}
        {product.reviewsCount > 0 && (
          <div className="flex items-center gap-1 text-[11px] text-navy/70">
            <Star size={13} className="fill-gold text-gold" />
            <span className="font-bold text-navy">{product.rating}</span>
            <span>({product.reviewsCount} تقييم)</span>
          </div>
        )}
        <div className="mt-auto pt-2.5">
          {priceRange ? (
            <p className="text-[12px] font-bold text-navy/60">
              من <span className="text-[14px] font-extrabold text-navy">{priceRange.min.toLocaleString("ar-EG")}</span> لـ{" "}
              <span className="text-[14px] font-extrabold text-navy">{priceRange.max.toLocaleString("ar-EG")}</span> ج.م
            </p>
          ) : (
            defaultVariant && <PriceTag price={defaultVariant.price} originalPrice={defaultVariant.originalPrice} />
          )}
        </div>
        <Link
          href={`/product/${product.slug}`}
          aria-label={`عرض تفاصيل ${product.name}`}
          className="mt-2.5 flex min-h-[44px] w-full items-center justify-center rounded-full border border-navy/15 text-[13px] font-bold text-navy transition group-hover:border-navy group-hover:bg-navy group-hover:text-white"
        >
          عرض التفاصيل
        </Link>
      </div>
    </div>
  );
}
