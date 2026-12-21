"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Star, MessageCircle, ShoppingCart, ShieldCheck, Truck, Check, Ruler, Banknote, X } from "lucide-react";
import { Product, VariantPrice } from "@/lib/types";
import { getVariant, formatPrice, computeDiscountPercent, products } from "@/lib/products";
import { arabicDigits } from "@/lib/catalog-helpers";
import { findCheaperAlternatives, findUpgradeStep } from "@/lib/brands";
import { sectionOf, sections } from "@/lib/taxonomy";
import { buildWhatsappLink, siteConfig } from "@/lib/config";
import { useCart } from "@/context/CartContext";
import { trackEvent } from "@/lib/pixel";
import { CATALOG_IDS } from "@/lib/catalog-ids";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PriceTag from "@/components/PriceTag";
import AddOnsBlock from "@/components/AddOnsBlock";
import ProductCard from "@/components/ProductCard";
import { productImageAtWidth, productImageSrcSet } from "@/lib/product-images";

// نص مقاس العميل: الأبعاد لو موجودة، وإلا اسم الاختيار زي ما هو (مثال: «١٠٠ سم» أو «١٠٠٠ جرام»)
function sizeTextOf(size?: { label: string; widthCm?: number; lengthCm?: number }): string {
  if (!size) return "";
  const hasDims = typeof size.widthCm === "number" && typeof size.lengthCm === "number";
  const raw = hasDims ? `${size.widthCm} × ${size.lengthCm} سم` : size.label ?? "";
  return raw.trim() ? arabicDigits(raw) : "";
}

// نصوص الكتالوج اللي بتحيل على «أعلى الصفحة» بتتحول لتعليمات واضحة — عرض بس، مش تعديل بيانات
function cleanSpecText(text: string): string {
  if (!text.includes("حسب الاختيار المتاح أعلى الصفحة")) return text;
  const replacement = text.includes("الوزن") ? "اختار الوزن من قائمة المقاسات فوق" : "اختار من قائمة المقاسات فوق";
  return text.replace(/حسب الاختيار المتاح أعلى الصفحة\.?/, replacement);
}

export default function ProductDetailClient({ product }: { product: Product }) {
  const [activeImage, setActiveImage] = useState(0);
  const [sizeId, setSizeId] = useState(product.sizes[0]?.id);
  const [heightId, setHeightId] = useState(product.heights[0]?.id);

  // Pre-select the variant passed in the URL (e.g. from a cheaper-alternative card).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get("size");
    const h = params.get("height");
    const validSize = s && product.sizes.some((x) => x.id === s) ? s : undefined;
    const validHeight = h && product.heights.some((x) => x.id === h) ? h : undefined;
    if (!validSize && !validHeight) return;
    const selected = product.variantPrices.find((v) =>
      (!validSize || v.sizeId === validSize) && (!validHeight || v.heightId === validHeight)
    );
    // A recognized size and height can still be an unavailable pair.
    // Keep the valid default rather than rendering an empty product page.
    const actual = selected ?? product.variantPrices.find((v) =>
      v.sizeId === product.sizes[0]?.id && v.heightId === product.heights[0]?.id
    ) ?? product.variantPrices[0];
    if (actual) {
      setSizeId(actual.sizeId);
      setHeightId(actual.heightId);
      const url = new URL(window.location.href);
      url.searchParams.set("size", actual.sizeId);
      url.searchParams.set("height", actual.heightId);
      window.history.replaceState(window.history.state, "", url);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);
  const [quantity, setQuantity] = useState(1);
  const [addedMessage, setAddedMessage] = useState(false);
  // الشريط الثابت على الموبايل بيظهر بعد ما صندوق اختيار المقاس يطلع من الشاشة (زر الشراء نفسه بقى تحت المواصفات والضمان والتوصيل والدفع)
  const ctaRef = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(false);
  const { addItem } = useCart();

  const variant = useMemo(
    () => getVariant(product, sizeId, heightId),
    [product, sizeId, heightId]
  );

  // Only offer sizes that exist for the selected height: a pair with no price is not a real option.
  const availableSizes = useMemo(
    () => product.sizes.filter((s) => getVariant(product, s.id, heightId)),
    [product, heightId]
  );

  const selectedSize = product.sizes.find((s) => s.id === sizeId);
  const selectedHeight = product.heights.find((h) => h.id === heightId);
  const sizeText = sizeTextOf(selectedSize);

  // القسم اللي المنتج تابع له في المتجر (نفس قاعدة الفلترة) + سطر حقائق تحت الاسم
  const sectionSlug = sectionOf(product);
  const sectionName = sections.find((s) => s.slug === sectionSlug)?.name ?? null;
  const brandName = product.specs.find((sp) => sp.label === "الماركة")?.value ?? null;
  const factsLine = [
    brandName,
    product.springType,
    product.heights.length ? `الارتفاعات: ${product.heights.map((h) => h.label).join(" / ")}` : null,
    product.warrantyYears > 0 ? `ضمان ${product.warrantyYears} سنوات` : null,
  ].filter(Boolean).join(" · ");

  // اختيار العرض لوحده واختيار الطول لوحده، والاختيارات المتاحة بتتحسب من البيانات
  const selectedWidth = selectedSize?.widthCm;
  const selectedLength = selectedSize?.lengthCm;
  const availableWidths = useMemo(
    () => [...new Set(availableSizes.map((s) => s.widthCm ?? 0))].sort((a, b) => a - b),
    [availableSizes]
  );
  const availableLengths = useMemo(
    () =>
      [...new Set(availableSizes.filter((s) => s.widthCm === selectedWidth).map((s) => s.lengthCm ?? 0))].sort(
        (a, b) => a - b
      ),
    [availableSizes, selectedWidth]
  );
  // كل الأطوال اللي المنتج بيتغير بيها — عشان صف الطول يظهر حتى لو العرض المختار ليه طول واحد
  const allLengths = useMemo(
    () => [...new Set(product.sizes.map((s) => s.lengthCm).filter((l): l is number => typeof l === "number"))].sort((a, b) => a - b),
    [product.sizes]
  );
  const pickSize = (width?: number, length?: number) => {
    const matches = (s: Product["sizes"][number]) =>
      (width === undefined || s.widthCm === width) && (length === undefined || s.lengthCm === length);
    const exact = product.sizes.find((s) => matches(s) && getVariant(product, s.id, heightId));
    if (exact) return exact;
    // مفيش سعر للتركيبة دي: نجيب أول طول متاح لنفس العرض (أو أول عرض متاح لنفس الطول)
    return (
      product.sizes.find((s) => (width !== undefined ? s.widthCm === width : s.lengthCm === length) && getVariant(product, s.id, heightId)) ??
      product.sizes.find((s) => getVariant(product, s.id, heightId))
    );
  };
  const cheaperAlternatives = useMemo(
    () => findCheaperAlternatives(product, products, sizeId, heightId),
    [product, sizeId, heightId]
  );
  // «الخطوة اللي بعدها» — أقرب موديل أعلى من نفس الماركة والبناء، وفرق السعر من الكتالوج
  const upgradeStep = useMemo(
    () => findUpgradeStep(product, products, sizeId, heightId),
    [product, sizeId, heightId]
  );
  // كل المقاسات المتاحة بنفس الارتفاع المختار، بأسعار الكتالوج زي ما هي
  // ٣ موديلات تانية بنفس المقاس، الأقرب سعرًا للموديل الحالي
  const sameSizePicks = useMemo(() => {
    if (!variant) return [];
    return products
      .filter((p) => p.id !== product.id && p.category === "mattresses")
      .map((p) => ({ p, v: getVariant(p, sizeId, heightId) ?? p.variantPrices.find((v) => v.sizeId === sizeId) }))
      .filter((x): x is { p: Product; v: VariantPrice } => Boolean(x.v))
      .sort((a, b) => Math.abs(a.v.price - variant.price) - Math.abs(b.v.price - variant.price))
      .slice(0, 3)
      .map((x) => x.p);
  }, [product.id, sizeId, heightId, variant]);

  const sizePriceRows = useMemo(() => {
    return product.sizes
      .map((sz) => {
        const v = getVariant(product, sz.id, heightId);
        if (!v) return null;
        return { sizeId: sz.id, label: sizeTextOf(sz), price: v.price };
      })
      .filter((row): row is { sizeId: string; label: string; price: number } => row !== null)
      .sort((a, b) => a.price - b.price);
  }, [product, heightId]);

  useEffect(() => {
    // Report the variant the visitor actually opened (from the URL), not the default.
    const params = new URLSearchParams(window.location.search);
    const s = params.get("size");
    const h = params.get("height");
    const validSize = s && product.sizes.some((x) => x.id === s) ? s : undefined;
    const validHeight = h && product.heights.some((x) => x.id === h) ? h : undefined;
    const fromUrl = validSize || validHeight
      ? product.variantPrices.find((v) =>
          (!validSize || v.sizeId === validSize) && (!validHeight || v.heightId === validHeight))
      : undefined;
    const vSize = fromUrl?.sizeId ?? product.sizes[0]?.id;
    const vHeight = fromUrl?.heightId ?? product.heights[0]?.id;
    const id = CATALOG_IDS[product.slug]?.v[`${vSize}|${vHeight}`] ?? product.id;
    const vPrice = fromUrl?.price ?? variant?.price;
    trackEvent("ViewContent", {
      content_name: product.name,
      content_type: "product",
      content_ids: [id],
      contents: [{ id, quantity: 1 }],
      value: vPrice,
      currency: "EGP",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setShowSticky(entry.boundingClientRect.bottom <= 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!variant || !selectedSize || !selectedHeight) return null;

  const discountPercent = computeDiscountPercent(variant.originalPrice, variant.price);

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      category: product.category,
      productName: product.name,
      slug: product.slug,
      image: product.images[0],
      sizeLabel: selectedSize.label,
      heightLabel: selectedHeight.label,
      sizeId: selectedSize.id,
      heightId: selectedHeight.id,
      unitPrice: variant.price,
      originalUnitPrice: variant.originalPrice,
      quantity,
    });
    trackEvent("AddToCart", {
      content_name: product.name,
      content_type: "product",
      content_ids: [CATALOG_IDS[product.slug]?.v[`${sizeId}|${heightId}`] ?? product.id],
      contents: [{ id: CATALOG_IDS[product.slug]?.v[`${sizeId}|${heightId}`] ?? product.id, quantity }],
      value: variant.price * quantity,
      currency: "EGP",
    });
    setAddedMessage(true);
    setTimeout(() => setAddedMessage(false), 3000);
  };

  const whatsappMessage = `السلام عليكم، حابب أطلب:\n\n🛏️ ${product.name}\nالمقاس: ${selectedSize.label}\nالارتفاع: ${selectedHeight.label}\nالكمية: ${quantity}\nالسعر: ${formatPrice(variant.price * quantity)} ${siteConfig.currency}\n\nمنتظر ردكم 🙏`;

  const handleWhatsappClick = () => {
    trackEvent("InitiateCheckout", {
      content_name: product.name,
      content_type: "product",
      content_ids: [CATALOG_IDS[product.slug]?.v[`${sizeId}|${heightId}`] ?? product.id],
      contents: [{ id: CATALOG_IDS[product.slug]?.v[`${sizeId}|${heightId}`] ?? product.id, quantity }],
      value: variant.price * quantity,
      currency: "EGP",
    });
  };

  // أسئلة المنتج من محتوى الموقع المنشور: المقاسات، الضمان، الاسترجاع، التوصيل، الدفع.
  const productFaq = [
    {
      q: "إزاي أختار المقاس المناسب؟",
      a: "اختار العرض والطول من الاختيارات فوق. المقاسات المعروضة من 90×190 لحد 200×200، ولو محتاج مقاس مش موجود بننفّذ مقاسات خاصة حسب الطلب — كلمنا على واتساب.",
    },
    {
      q: "الضمان كام سنة؟",
      a: "المراتب عليها ضمان 10 سنوات ضد عيوب الصناعة.",
    },
    {
      q: "ينفع أستبدل أو أرجّع؟",
      a: "الاستبدال أو الاسترجاع خلال 14 يوم من استلام المنتج، حسب شروط الاسترجاع المنشورة على الموقع.",
    },
    {
      q: "التوصيل بياخد قد إيه وبيتكلف كام؟",
      a: "التوصيل من 24 لـ72 ساعة من تأكيد الطلب. في القاهرة والجيزة الشحن 500 ج.م، ومجاني للطلبات من 20,000 ج.م. باقي المحافظات 300 ج.م لكل مرتبة، و300 ج.م للطلب لو من غير مراتب.",
    },
    {
      q: "الدفع إزاي؟",
      a: "الدفع عند الاستلام كاش للمندوب. الدفع أونلاين لسه مش متاح على الموقع، وهيتفتح لما يتفعّل الدفع الإلكتروني.",
    },
  ];

  return (
    <>
      <Header />
      <main className="container-app pt-6 pb-28 md:pb-24">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          {/* معرض الصور */}
          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <div className="relative overflow-hidden rounded-2xl border border-navy/10 bg-white">
              <div className="aspect-[4/3]">
                <img src={productImageAtWidth(product.images[activeImage], 960)} srcSet={productImageSrcSet(product.images[activeImage])} sizes="(min-width: 1024px) 560px, 100vw" decoding="async" fetchPriority="high" alt={product.name} className="h-full w-full object-contain" />
              </div>
              {product.imageNote && (
                <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-navy/80">
                  {product.imageNote}
                </span>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button
                    type="button"
                    aria-label={`صورة ${i + 1} لمنتج ${product.name}`}
                    key={img}
                    onClick={() => setActiveImage(i)}
                    className={`aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-xl border transition ${
                      activeImage === i ? "border-gold" : "border-navy/10 hover:border-navy/30"
                    }`}
                  >
                    <img src={productImageAtWidth(img, 160)} loading="lazy" decoding="async" alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* تفاصيل المنتج */}
          <div className="min-w-0">
            {/* على الموبايل: الاسم والسعر تحت الصورة، وثابتين فوق وانت بتختار المقاس */}
            <div className="sticky top-[126px] z-30 -mt-2 mb-3 border-b border-navy/10 bg-white/95 py-2 backdrop-blur lg:hidden">
              <h1 className="text-[19px] font-extrabold leading-snug text-navy">{product.name}</h1>
              {variant && (
                <div className="mt-1 flex flex-wrap items-baseline gap-2">
                  {sizeId === product.sizes[0]?.id && (
                    <span className="text-[11px] font-bold text-navy/55">يبدأ من</span>
                  )}
                  <PriceTag price={variant.price} originalPrice={variant.originalPrice} />
                  {sizeText && (
                    <span className="text-[11px] font-bold text-navy/55">مقاس {sizeText}</span>
                  )}
                </div>
              )}
            </div>
            <div className="mb-2 flex items-center gap-2">
              {product.isNew && <span className="badge-gold">جديد</span>}
              {product.reviewsCount > 0 && (
                <span className="flex items-center gap-1 text-[13px] text-navy/70">
                  <Star size={15} className="fill-gold text-gold" />
                  <span className="font-bold text-navy">{product.rating}</span> ({product.reviewsCount} تقييم)
                </span>
              )}
            </div>
            <p className="hidden text-[24px] font-extrabold leading-snug text-navy sm:text-[30px] lg:block">{product.name}</p>
            {factsLine && <p className="mt-2 text-[13px] font-bold leading-6 text-navy/70">{factsLine}</p>}
            {sectionName && sectionSlug && (
              <Link
                href={`/shop?section=${sectionSlug}`}
                className="mt-3 inline-flex items-center gap-1 rounded-full bg-navy/[0.05] px-3 py-1 text-[12px] font-extrabold text-navy transition hover:bg-gold/20"
              >
                القسم: {sectionName}
              </Link>
            )}

            <div ref={ctaRef} className="mt-5 overflow-hidden rounded-2xl border border-navy/10 bg-white">
              {/* الارتفاع */}
              {product.heights.length > 1 && (
                <div className="flex items-start gap-3 border-b border-navy/[0.07] px-4 py-3">
                  <p className="w-20 shrink-0 pt-3 text-[13px] font-extrabold text-navy">الارتفاع</p>
                  <div className="grid flex-1 grid-cols-4 gap-2 sm:grid-cols-6">
                    {product.heights.map((h) => (
                      <button
                        key={h.id}
                        onClick={() => {
                          setHeightId(h.id);
                          if (!getVariant(product, sizeId, h.id)) {
                            const available = product.variantPrices.find((v) => v.heightId === h.id);
                            if (available) setSizeId(available.sizeId);
                          }
                        }}
                        className={`size-chip !min-w-0 ${heightId === h.id ? "size-chip-active" : ""}`}
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* العرض */}
              {availableWidths.length > 1 && (
                <div className="flex items-start gap-3 border-b border-navy/[0.07] px-4 py-3">
                  <p className="w-20 shrink-0 pt-3 text-[13px] font-extrabold text-navy">العرض</p>
                  <div className="grid flex-1 grid-cols-4 gap-2 sm:grid-cols-6">
                    {availableWidths.map((w) => (
                      <button
                        key={w}
                        onClick={() => {
                          const next = pickSize(w, selectedLength);
                          if (next) setSizeId(next.id);
                        }}
                        className={`size-chip !min-w-0 ${selectedWidth === w ? "size-chip-active" : ""}`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* الطول */}
              {allLengths.length > 1 && (
                <div className="flex items-start gap-3 px-4 py-3">
                  <p className="w-20 shrink-0 pt-3 text-[13px] font-extrabold text-navy">الطول</p>
                  <div className="grid flex-1 grid-cols-4 gap-2 sm:grid-cols-6">
                    {allLengths.map((l) => {
                      const available = availableLengths.includes(l);
                      return (
                        <button
                          key={l}
                          disabled={!available}
                          onClick={() => {
                            const next = pickSize(selectedWidth, l);
                            if (next) setSizeId(next.id);
                          }}
                          className={`size-chip !min-w-0 ${selectedLength === l ? "size-chip-active" : ""} ${
                            available ? "" : "cursor-not-allowed opacity-35"
                          }`}
                        >
                          {l}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* جدول كل المقاسات وأسعارها — نفس أسعار الكتالوج، بيتحسب على الارتفاع المختار */}
            {sizePriceRows.length > 1 && (
              <details className="mt-3 rounded-2xl border border-navy/10 bg-white px-4 py-3">
                <summary className="cursor-pointer list-none text-[13px] font-extrabold text-[#85691a]">
                  كل المقاسات والأسعار ({sizePriceRows.length} مقاس)
                </summary>
                <div className="mt-3 divide-y divide-navy/[0.07]">
                  {sizePriceRows.map((row) => (
                    <div key={row.sizeId} className="flex items-center justify-between gap-3 py-2 text-[13px]">
                      <span className="font-bold text-navy/70">{row.label}</span>
                      <span className="flex items-center gap-2">
                        <span className="font-extrabold text-navy">{row.price.toLocaleString("ar-EG")} ج.م</span>
                        <button
                          type="button"
                          onClick={() => setSizeId(row.sizeId)}
                          className="rounded-full border border-navy/15 px-2.5 py-1 text-[11px] font-bold text-navy transition hover:border-gold hover:text-gold-dark"
                        >
                          اختار
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            )}

            {/* السعر بيظهر بعد ما المقاس يتحدد */}
            <div className="mt-5 border-t border-navy/10 pt-5">
              {sizeText && (
                <p className="mb-1 text-[13px] font-bold text-navy/55">
                  المقاس المختار: {sizeText}
                </p>
              )}
              {/* السعر معروض مرة واحدة فوق الصورة على الموبايل؛ هنا بيظهر على الديسكتوب بس */}
              <div className="hidden flex-wrap items-baseline gap-3 lg:flex">
                <PriceTag price={variant.price} originalPrice={variant.originalPrice} size="lg" />
              </div>
              {discountPercent > 0 && (
                <p className="mt-1.5 text-[13px] font-bold text-emerald-700">
                  وفرت {formatPrice(variant.originalPrice - variant.price)} {siteConfig.currency} ({discountPercent}%)
                </p>
              )}
            </div>

            {/* حاسبة المقاس */}
            <p className="mt-3">
              <Link href="/size-guide#calculator" className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#85691a] underline underline-offset-4">
                <Ruler size={15} aria-hidden="true" /> احسب مقاس أوضتك
              </Link>
            </p>

            {/* مقاسات خاصة */}
            <p className="mt-4 flex items-start gap-2 text-[13px] font-bold leading-6 text-navy/70">
              <Ruler size={16} className="mt-1 shrink-0 text-gold-dark" aria-hidden="true" />
              بنفّذ مقاسات خاصة حسب الطلب، تواصل معانا لمعرفة التفاصيل
            </p>

            {/* شريط ثابت على الموبايل: السعر الإجمالي وزر الإضافة للسلة (نفس الدالة والتتبع الموجودين) */}
            <div className={`fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-navy/10 bg-white px-4 py-2 transition-transform ${showSticky ? "translate-y-0" : "pointer-events-none translate-y-full"}`}>
              <div className="min-w-0">
                <p className="text-xs font-bold text-navy/70">السعر</p>
                <p className="truncate text-lg font-extrabold text-navy">
                  {formatPrice(variant.price * quantity)} {siteConfig.currency}
                </p>
              </div>
              <button onClick={handleAddToCart} className="btn-primary !min-h-[44px] whitespace-nowrap !px-5">
                <ShoppingCart size={18} /> أضف إلى السلة
              </button>
            </div>

            {/* توست فوق الشريط الثابت — بيظهر ٣ ثواني وبيروح لوحده */}
            <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-16 z-50 flex justify-center px-4">
              {addedMessage && (
                <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-navy px-4 py-2.5 text-sm font-bold text-white shadow-luxury">
                  <Check size={16} aria-hidden="true" /> اتضافت للسلة
                  <Link href="/cart" className="rounded-full bg-gold px-3 py-1 text-[13px] font-extrabold text-navy">اعرض السلة</Link>
                </div>
              )}
            </div>

          </div>
        </div>

        <section className="mt-16">
          <h2 className="section-title mb-6">عن المنتج</h2>
          {product.readableDescription ? (
            <div className="card max-w-3xl p-6 sm:p-8">
              <p className="mb-5 leading-8 text-navy/80">{product.readableDescription.intro}</p>
              <ul className="space-y-3 text-navy/80">
                {product.readableDescription.points.map((point) => (
                  <li key={point} className="flex items-start gap-3 leading-7">
                    <Check size={18} className="mt-1 shrink-0 text-gold-dark" />
                    <span>{cleanSpecText(point)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="max-w-3xl leading-8 text-navy/70">{product.description}</p>
          )}
        </section>

        {/* المواصفات */}
        <section className="mt-16 max-w-2xl">
          <h2 className="section-title mb-6">المواصفات التفصيلية</h2>
          <div className="card overflow-hidden">
            {sectionName && sectionSlug && (
              <div className="flex items-center justify-between bg-white p-4 text-sm">
                <span className="font-bold text-navy/70">القسم</span>
                <Link href={`/shop?section=${sectionSlug}`} className="font-extrabold text-navy hover:text-gold-dark">
                  {sectionName}
                </Link>
              </div>
            )}
            {product.specs.filter((sp) => sp.label !== "عدد الاختيارات").map((spec, i) => (
              <div
                key={spec.label}
                className={`flex items-center justify-between p-4 text-sm ${i % 2 === 0 ? "bg-white" : "bg-paper"}`}
              >
                <span className="font-bold text-navy/70">{spec.label}</span>
                <span className="font-extrabold text-navy">
                  {spec.value && spec.value.trim() ? cleanSpecText(spec.value) : "يُؤكد مع المعرض قبل الطلب"}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* الضمان — بعد المواصفات مباشرة */}
        {product.warrantyYears > 0 && (
          <section className="mt-16 max-w-3xl">
            <h2 className="section-title mb-6">الضمان</h2>
            <div className="card p-6">
              <p className="flex items-start gap-2 text-[15px] font-extrabold leading-8 text-navy">
                <ShieldCheck size={20} className="mt-1 shrink-0 text-gold-dark" aria-hidden="true" />
                ضمان {arabicDigits(String(product.warrantyYears))} سنوات على المرتبة ضد عيوب الصناعة
              </p>
              <ul className="mt-4 space-y-2 text-[13px] leading-7 text-navy/75">
                <li>الضمان بيغطي عيوب الصناعة في السوست والإسفنج، وأي عيب في التصنيع يظهر مع الاستخدام الطبيعي.</li>
                <li>مش بيغطي الاستهلاك الطبيعي زي طبع الجسم وخشونة القماش، ولا البقع والحرق والقطع، ولا سوء الاستخدام، ولا المقاسات الخاصة.</li>
              </ul>
              <p className="mt-4 text-[13px] font-bold leading-7 text-navy/70">
                للمطالبة بالضمان كلّمنا على واتساب ومعاك فاتورة الشراء.{" "}
                <Link href="/warranty-policy" className="text-[#85691a] underline underline-offset-4">تفاصيل الضمان</Link>
              </p>
            </div>
          </section>
        )}

        {/* التوصيل */}
        <section className="mt-16 max-w-3xl">
          <h2 className="section-title mb-6">التوصيل</h2>
          <div className="card p-6">
            <p className="flex items-start gap-2 text-[15px] font-extrabold leading-8 text-navy">
              <Truck size={20} className="mt-1 shrink-0 text-gold-dark" aria-hidden="true" />
              التوصيل من {arabicDigits("24")} لـ{arabicDigits("72")} ساعة من تأكيد الطلب، وبنكلمك قبل التسليم لتحديد الميعاد
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-7 text-navy/75">
              <li>القاهرة والجيزة: {formatPrice(siteConfig.shippingFee)} {siteConfig.currency} للطلب، ومجاني لو قيمة المنتجات {formatPrice(siteConfig.freeShippingThreshold)} {siteConfig.currency} أو أكتر.</li>
              <li>باقي المحافظات: {formatPrice(300)} {siteConfig.currency} عن كل مرتبة، و{formatPrice(300)} {siteConfig.currency} للطلب اللي من غير مراتب.</li>
              <li>الاستلام من المعرض في مدينة نصر، يوميًا من {arabicDigits("12")} ظهرًا لحد {arabicDigits("10")} مساءً.</li>
            </ul>
            <p className="mt-4 text-[13px] font-bold leading-7 text-navy/70">
              <Link href="/shipping-policy" className="text-[#85691a] underline underline-offset-4">تفاصيل الشحن والتوصيل</Link>
            </p>
          </div>
        </section>

        {/* الدفع */}
        <section className="mt-16 max-w-3xl">
          <h2 className="section-title mb-6">الدفع</h2>
          <div className="card p-6">
            <p className="flex items-start gap-2 text-[15px] font-extrabold leading-8 text-navy">
              <Banknote size={20} className="mt-1 shrink-0 text-gold-dark" aria-hidden="true" />
              الدفع عند الاستلام كاش للمندوب
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-7 text-navy/75">
              <li>مفيش دفع أونلاين على الموقع، وبتدفع للمندوب وقت التسليم.</li>
              <li>بنكلمك قبل التسليم لتأكيد الطلب والميعاد.</li>
            </ul>
          </div>
        </section>

        {/* الشراء — أضف للسلة والطلب السريع بعد المواصفات والضمان والتوصيل والدفع */}
        <section className="mt-16 max-w-3xl">
          <h2 className="section-title mb-6">اطلب المنتج</h2>
          <div className="card p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[13px] font-bold text-navy/60">
                {sizeText}
                {sizeText ? " · " : ""}
                ارتفاع {selectedHeight.label}
              </p>
              <p className="text-[22px] font-extrabold text-navy">
                {formatPrice(variant.price * quantity)} {siteConfig.currency}
              </p>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <p className="text-[13px] font-extrabold text-navy">الكمية</p>
              <div className="flex items-center overflow-hidden rounded-full border border-navy/15">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="تقليل الكمية"
                  className="flex h-11 w-11 items-center justify-center font-bold text-navy transition hover:bg-navy/5"
                >
                  −
                </button>
                <span className="w-10 text-center font-bold text-navy">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="زيادة الكمية"
                  className="flex h-11 w-11 items-center justify-center font-bold text-navy transition hover:bg-navy/5"
                >
                  +
                </button>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <button onClick={handleAddToCart} className="btn-primary w-full sm:flex-1">
                <ShoppingCart size={20} /> أضف إلى السلة
              </button>
              <a
                href={buildWhatsappLink(whatsappMessage)}
                target="_blank"
                rel="noreferrer"
                onClick={handleWhatsappClick}
                className="btn-whatsapp w-full sm:flex-1"
              >
                <MessageCircle size={20} /> طلب سريع عبر واتساب
              </a>
            </div>
            {addedMessage && (
              <p className="mt-3 flex items-center gap-2 text-sm font-bold text-emerald-600">
                <Check size={16} /> تمت الإضافة إلى السلة بنجاح
              </p>
            )}
          </div>
        </section>

        <section id="faq" className="mt-16 max-w-3xl scroll-mt-32">
          <h2 className="section-title mb-6">أسئلة شائعة</h2>
          <div className="space-y-2">
            {productFaq.map((item) => (
              <details key={item.q} className="card p-4 open:bg-white">
                <summary className="cursor-pointer list-none font-extrabold text-navy marker:hidden">{item.q}</summary>
                <p className="mt-2 leading-7 text-navy/75">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* الاقتراحات والبدائل — تحت خالص بعد الطلب */}
        {/* الباقات */}
        {product.bundles && product.bundles.length > 0 && (
          <section className="mt-16">
            <h2 className="section-title mb-6">باقات توفير مقترحة</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {product.bundles.map((bundle) => (
                <div key={bundle.id} className="card flex gap-4 p-5">
                  <div>
                    <p className="font-extrabold text-navy">{bundle.title}</p>
                    <ul className="mt-1 space-y-0.5 text-xs text-navy/70">
                      {bundle.includes.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                    <span className="badge-gold mt-2 inline-flex">وفر {bundle.extraDiscountPercent}% إضافية</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

            {/* الخطوة اللي بعدها — فرق السعر من الكتالوج، مفيش رقم بيتحسب هنا */}
            {upgradeStep && (
              <p className="mt-4 rounded-xl bg-[#85691a]/10 px-3 py-2.5 text-[13px] font-bold leading-6 text-navy">
                لو زوّدت {formatPrice(upgradeStep.priceDiff)} {siteConfig.currency} تاخد{" "}
                <Link
                  href={`/product/${upgradeStep.product.slug}?size=${sizeId}&height=${heightId}`}
                  className="text-[#85691a] underline underline-offset-4"
                >
                  {upgradeStep.product.name}
                </Link>
                {upgradeStep.warrantyDiff > 0 ? ` — وضمان ${upgradeStep.warrantyDiff} سنة أكتر` : ""}
              </p>
            )}

            <AddOnsBlock excludeIds={[product.id]} />
        {/* موديلات تانية بنفس المقاس — آخر الصفحة عشان للعميل يبقى فيه مخرج */}
        {sameSizePicks.length > 0 && sizeText && (
          <section className="mt-16">
            <h2 className="section-title mb-2">موديلات تانية بمقاس {sizeText}</h2>
            <p className="mb-6 text-center text-sm text-navy/70">نفس المقاس اللي اختارته، من موديلات تانية في الكتالوج.</p>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
              {sameSizePicks.map((p) => <ProductCard key={p.id} product={p} compact />)}
            </div>
            <p className="mt-6 text-center">
              <Link href={`/shop?size=${sizeId}`} className="text-sm font-extrabold text-[#85691a] underline underline-offset-4">
                شوف كل الموديلات بمقاس {sizeText}
              </Link>
            </p>
          </section>
        )}

        {/* بدائل بنفس المواصفات وبسعر أقل — بعد المواصفات والوصف */}
        {cheaperAlternatives.length > 0 && (
          <section className="mt-16">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h2 className="section-title">بدائل بنفس المواصفات وبسعر أقل</h2>
              <span className="badge-gold">بديل أوفر</span>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-navy/70">
              نفس نوع السوست والحشو والتصنيف، وبنفس المقاس والارتفاع — تقدر توفر لحد{" "}
              {formatPrice(Math.max(...cheaperAlternatives.map((alt) => alt.currentPrice - alt.variant.price)))}{" "}
              {siteConfig.currency}.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {cheaperAlternatives.map((alt) => (
                <Link
                  key={alt.product.slug}
                  href={`/product/${alt.product.slug}?size=${alt.variant.sizeId}&height=${alt.variant.heightId}`}
                  className="card p-3 transition hover:border-gold/60"
                >
                  <span className="flex items-center gap-3">
                    <img
                      src={productImageAtWidth(alt.product.images[0], 200)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-16 w-20 shrink-0 rounded-lg object-cover object-bottom"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-extrabold text-navy">{alt.product.name}</span>
                      <span className="mt-0.5 block text-[11px] text-navy/60">
                        {alt.sizeLabel} / {alt.heightLabel}
                      </span>
                      <span className="mt-1 flex flex-wrap items-baseline gap-x-2">
                        <span className="text-sm font-extrabold text-navy">
                          {formatPrice(alt.variant.price)}{" "}
                          <span className="text-[11px] font-bold text-navy/70">{siteConfig.currency}</span>
                        </span>
                        <span className="text-[11px] font-extrabold text-emerald-700">
                          توفر {formatPrice(alt.currentPrice - alt.variant.price)} {siteConfig.currency}
                        </span>
                      </span>
                    </span>
                  </span>
                  {alt.differences.length > 0 && (
                    <span className="mt-2 block rounded-lg bg-amber-50 px-2.5 py-2 text-[11px] font-bold leading-5 text-amber-800">
                      <span className="text-amber-900">الاختلافات عن هذا المنتج: </span>
                      {alt.differences.join(" • ")}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10">
          <Link href="/shop" className="font-bold text-navy hover:text-gold-dark">
            ← الرجوع للمتجر
          </Link>
        </div>

        {/* عرض توضيحي عند الخروج: بدائل مطابقة في المواصفات وبسعر أقل */}
        <AlternativeExitOffer
          currentName={product.name}
          items={cheaperAlternatives.map((alt) => ({
            slug: alt.product.slug,
            name: alt.product.name,
            image: productImageAtWidth(alt.product.images[0], 320),
            price: alt.variant.price,
            saving: alt.currentPrice - alt.variant.price,
            sizeLabel: alt.sizeLabel,
            heightLabel: alt.heightLabel,
            differences: alt.differences,
          }))}
        />
      </main>
      <Footer faqHref="#faq" />
    </>
  );
}

// ---------------------------------------------------------------------------
// عرض توضيحي عند الخروج: بدائل بنفس مواصفات المنتج اللي الزائر واقف عليه بسعر أقل.
// بيظهر مرة واحدة للزائر (7 أيام) ومش بيظهر لو مفيش بدائل مطابقة فعلاً.
// الموبايل: زر الرجوع أو سكرول لفوق بقوة. الديسكتوب: خروج الماوس من أعلى الشاشة.
const ALT_DISMISS_KEY = "aboarab-alt-offer-until";
const ALT_SHOWN_KEY = "aboarab-alt-offer-shown";
const ALT_DISMISS_DAYS = 7;

type AltOfferItem = {
  slug: string;
  name: string;
  image: string;
  price: number;
  saving: number;
  sizeLabel: string;
  heightLabel: string;
  differences: string[];
};

function AlternativeExitOffer({ items, currentName }: { items: AltOfferItem[]; currentName: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!items.length) return;
    try {
      const until = Number(window.localStorage.getItem(ALT_DISMISS_KEY) ?? 0);
      if (Number.isFinite(until) && Date.now() < until) return;
      if (window.sessionStorage.getItem(ALT_SHOWN_KEY) === "1") return;
    } catch {
      return;
    }

    let done = false;
    let lastY = window.scrollY;
    let upBurst = 0;
    let downTotal = 0;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const cleanups: Array<() => void> = [];

    const fire = () => {
      if (done) return;
      done = true;
      try {
        window.sessionStorage.setItem(ALT_SHOWN_KEY, "1");
      } catch {
        // تجاهل
      }
      cleanups.forEach((fn) => fn());
      setOpen(true);
    };

    const onMouseOut = (e: MouseEvent) => {
      if (e.relatedTarget) return;
      if (e.clientY > 0) return;
      fire();
    };

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      if (delta < 0) {
        upBurst += -delta;
        if (downTotal > 400 && upBurst > 250) fire();
      } else if (delta > 0) {
        downTotal += delta;
        upBurst = 0;
      }
    };

    const onPopState = () => fire();

    if (isTouch) {
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
      try {
        window.history.pushState({ aboarabAltGuard: 1 }, "");
        window.addEventListener("popstate", onPopState);
        cleanups.push(() => window.removeEventListener("popstate", onPopState));
      } catch {
        // تجاهل
      }
    } else {
      document.addEventListener("mouseout", onMouseOut);
      cleanups.push(() => document.removeEventListener("mouseout", onMouseOut));
    }

    return () => cleanups.forEach((fn) => fn());
  }, [items.length]);

  const dismiss = () => {
    try {
      window.localStorage.setItem(ALT_DISMISS_KEY, String(Date.now() + ALT_DISMISS_DAYS * 24 * 60 * 60 * 1000));
    } catch {
      // تجاهل
    }
    setOpen(false);
  };

  if (!open || !items.length) return null;
  const maxSaving = Math.max(...items.map((i) => i.saving));

  return (
    <div className="mx-auto w-full max-w-2xl px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="mx-auto max-h-[75vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gold/50 bg-white shadow-2xl">
        <div className="flex items-start gap-3 border-b border-navy/10 bg-[#FBF7EC] p-4">
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-extrabold text-gold-dark">بديل أوفر</p>
            <p className="mt-1 text-sm font-extrabold leading-6 text-navy">منتجات بنفس مواصفات {currentName} بسعر أقل</p>
            <p className="mt-1 text-xs leading-5 text-navy/70">
              نفس نوع السوست والحشو والتصنيف، وبنفس المقاس والارتفاع — تقدر توفر لحد {formatPrice(maxSaving)} {siteConfig.currency}.
            </p>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="إغلاق العرض التوضيحي"
            className="shrink-0 rounded-full p-2.5 text-navy/60 transition hover:bg-navy/5 hover:text-navy"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <ul className="divide-y divide-navy/[0.07]">
          {items.map((item) => (
            <li key={item.slug}>
              <Link href={`/product/${item.slug}`} onClick={dismiss} className="flex items-center gap-3 p-3 transition hover:bg-navy/[0.03]">
                <img src={item.image} alt="" className="h-16 w-20 shrink-0 rounded-lg object-cover object-bottom" loading="lazy" decoding="async" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-extrabold text-navy">{item.name}</span>
                  <span className="mt-0.5 block text-[11px] text-navy/60">
                    {item.sizeLabel} / {item.heightLabel}
                  </span>
                  <span className="mt-1 flex flex-wrap items-baseline gap-x-2">
                    <span className="text-sm font-extrabold text-navy">
                      {formatPrice(item.price)} <span className="text-[11px] font-bold text-navy/70">{siteConfig.currency}</span>
                    </span>
                    <span className="text-[11px] font-extrabold text-emerald-700">
                      توفر {formatPrice(item.saving)} {siteConfig.currency}
                    </span>
                  </span>
                  {item.differences.length > 0 && (
                    <span className="mt-1 block text-[11px] font-bold leading-5 text-amber-700">
                      الاختلافات عن هذا المنتج: {item.differences.join(" • ")}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="border-t border-navy/10 p-3">
          <button type="button" onClick={dismiss} className="w-full rounded-full border border-navy/15 py-2.5 text-[13px] font-bold text-navy/70">
            لأ شكراً، كمل في المنتج
          </button>
        </div>
      </div>
    </div>
  );
}
