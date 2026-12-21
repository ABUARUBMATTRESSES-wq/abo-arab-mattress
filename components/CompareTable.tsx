"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Product } from "@/lib/types";
import { getDefaultVariant, getVariant, arabicDigits, groupSizesByWidth } from "@/lib/catalog-helpers";
import PriceTag from "./PriceTag";
import { useCart } from "@/context/CartContext";
import { versionedImage } from "@/lib/product-images";

export default function CompareTable({ items, sizeId: forcedSizeId }: { items: Product[]; sizeId?: string }) {
  // Sizes that every compared product really offers, so the same-size comparison never invents a price.
  const commonSizes = items.length === 0 ? [] : items[0].sizes.filter((s) => items.every((p) => p.sizes.some((x) => x.id === s.id)));
  const [pickedSize, setPickedSize] = useState("");
  const { addItem } = useCart();
  if (items.length === 0) return null;
  const activeSizeId = forcedSizeId ?? (commonSizes.some((s) => s.id === pickedSize) ? pickedSize : "");
  const activeSize = commonSizes.find((s) => s.id === activeSizeId);

  const rows: { label: string; render: (p: Product) => React.ReactNode }[] = [
    { label: activeSize ? `السعر لمقاس ${activeSize.label}` : "السعر", render: (p) => {
      if (activeSize) {
        const rowsForSize = p.heights
          .map((h) => ({ h, v: getVariant(p, activeSize.id, h.id) }))
          .filter((x) => x.v);
        if (rowsForSize.length === 0) return "غير متاح بهذا المقاس";
        return (
          <ul className="space-y-1">
            {rowsForSize.map(({ h, v }) => (
              <li key={h.id} className="text-xs leading-6 text-navy/70">
                <span className="font-bold text-navy">{h.label}:</span> {v!.price.toLocaleString("ar-EG")} ج.م
              </li>
            ))}
          </ul>
        );
      }
      const v = getDefaultVariant(p);
      if (!v) return "—";
      const size = p.sizes.find(s => s.id === v.sizeId);
      const height = p.heights.find(h => h.id === v.heightId);
      return <div className="space-y-2"><PriceTag price={v.price} originalPrice={v.originalPrice} size="sm" /><p className="text-xs leading-6 text-navy/70">المقاس: {size?.label}، الارتفاع: {height?.label}</p></div>;
    }},
    { label: "نوع السوست", render: (p) => p.springType ?? "—" },
    { label: "الارتفاعات المتاحة", render: (p) => p.heights.map((h) => h.label).join(" / ") },
    { label: "الضمان", render: (p) => (p.warrantyYears > 0 ? `${p.warrantyYears} سنوات` : "—") },
    { label: "درجة الصلابة", render: (p) => p.firmness ?? "—" },
    { label: "المقاسات المتاحة", render: (p) => {
      const groups = groupSizesByWidth(p.sizes);
      if (groups.length === 0) return arabicDigits(p.sizes.map((s) => s.label).join(" / "));
      return (
        <details className="text-xs">
          <summary className="cursor-pointer list-none font-bold text-[#85691a] underline underline-offset-4">+ كل المقاسات</summary>
          <ul className="mt-1 space-y-1">
            {groups.map((g) => (
              <li key={g.width} className="whitespace-nowrap leading-6">
                <span className="font-bold text-navy">عرض {arabicDigits(String(g.width))}:</span>{" "}
                أطوال {g.lengths.map((n) => arabicDigits(String(n))).join(" / ")}
              </li>
            ))}
          </ul>
        </details>
      );
    } },
    { label: "الطلب", render: (p) => {
      // المرجع هو المقاس المعروض في الكارت: مربوط بمقاس المقارنة؟ نضيفه هو بالظبط.
      // مش مربوط؟ منضيفش حاجة من عندنا — نفتح صفحة المنتج على نفس المقاس والعميل يختار.
      const shownSize = activeSize ?? p.sizes.find((s) => s.id === getDefaultVariant(p)?.sizeId);
      const shownHeight = shownSize ? p.heights.find((h) => getVariant(p, shownSize.id, h.id)) : undefined;
      const shownVariant = shownSize && shownHeight ? getVariant(p, shownSize.id, shownHeight.id) : undefined;
      const productHref = shownSize
        ? `/product/${p.slug}?size=${shownSize.id}${shownHeight ? `&height=${shownHeight.id}` : ""}`
        : `/product/${p.slug}`;

      if (activeSize && shownVariant && shownSize && shownHeight) {
        return (
          <div className="flex flex-col items-stretch gap-2">
            <button
              type="button"
              onClick={() =>
                addItem({
                  productId: p.id,
                  category: p.category,
                  productName: p.name,
                  slug: p.slug,
                  image: p.images[0],
                  sizeLabel: shownSize.label,
                  heightLabel: shownHeight.label,
                  sizeId: shownSize.id,
                  heightId: shownHeight.id,
                  unitPrice: shownVariant.price,
                  originalUnitPrice: shownVariant.originalPrice,
                  quantity: 1,
                })
              }
              className="btn-primary !min-h-[40px] !px-4 !text-[13px]"
            >
              أضف إلى السلة
            </button>
            <span className="text-center text-[11px] font-bold text-navy/60">مقاس {arabicDigits(shownSize.label)}</span>
            <Link href={productHref} className="text-center text-[12px] font-extrabold text-[#85691a] underline underline-offset-4">
              افتح المنتج
            </Link>
          </div>
        );
      }

      return (
        <div className="flex flex-col items-stretch gap-2">
          <Link href={productHref} className="btn-primary !min-h-[40px] !px-4 !text-[13px]">
            اختار المقاس وأضف
          </Link>
          {shownSize && <span className="text-center text-[11px] font-bold text-navy/60">المقاس المعروض: {arabicDigits(shownSize.label)}</span>}
        </div>
      );
    } },
  ];

  // Hide a row that would be empty for every compared product.
  const hasFirmness = items.some((p) => Boolean(p.firmness));
  const visibleRows = (hasFirmness ? rows : rows.filter((row) => row.label !== "درجة الصلابة")).filter(
    (row) => !(activeSize && (row.label === "المقاسات المتاحة"))
  );

  // لينك المقارنة اللي يتبعت على واتساب: نفس الموديلات ونفس المقاس المختار.
  const shareOnWhatsapp = () => {
    const params = new URLSearchParams({ compare: "1", ids: items.map((p) => p.id).join(",") });
    if (activeSizeId) params.set("size", activeSizeId);
    const link = `${window.location.origin}/shop?${params.toString()}#compare-table`;
    const text = `مقارنة المراتب من أبو عرب:\n${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      {forcedSizeId === undefined && commonSizes.length > 0 ? (
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label htmlFor="compare-size" className="text-sm font-bold text-navy">قارن على نفس المقاس:</label>
        <select
          id="compare-size"
          value={activeSizeId}
          onChange={(e) => setPickedSize(e.target.value)}
          className="rounded-xl border border-navy/20 bg-white px-3 py-2 text-sm font-bold text-navy"
        >
          <option value="">المقاس الافتراضي لكل موديل</option>
          {commonSizes.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </div>
      ) : (
        <span />
      )}
      <button
        type="button"
        onClick={shareOnWhatsapp}
        className="flex items-center gap-2 rounded-full border border-navy/15 px-4 py-2 text-sm font-bold text-navy transition hover:border-gold hover:text-gold-dark"
      >
        <MessageCircle size={16} aria-hidden="true" /> ابعت المقارنة على واتساب
      </button>
    </div>
    {/* على الموبايل: كارت لكل موديل بدل الجدول العريض */}
    <div id="compare-table" className="space-y-4 md:hidden">
      {items.map((p) => (
        <article key={p.id} className="rounded-2xl border border-navy/10 bg-white p-4">
          <div className="flex items-center gap-3 border-b border-navy/10 pb-3">
            <img src={versionedImage(p.images[0])} alt={p.name} className="h-14 w-14 rounded-lg object-cover" />
            <p className="text-[14px] font-extrabold leading-6 text-navy">{p.name}</p>
          </div>
          <dl className="mt-2 divide-y divide-navy/[0.07]">
            {visibleRows.map((row) => (
              <div key={row.label} className="flex items-start justify-between gap-3 py-2">
                <dt className="shrink-0 text-[12px] font-bold text-navy/55">{row.label}</dt>
                <dd className="text-left text-[13px] font-bold text-navy">{row.render(p)}</dd>
              </div>
            ))}
          </dl>
        </article>
      ))}
    </div>

    <div className="hidden overflow-x-auto rounded-2xl border border-navy/10 md:block">
      <table className="w-full min-w-[600px] border-collapse text-sm">
        <thead>
          <tr className="bg-navy text-white">
            <th className="sticky right-0 z-10 bg-navy p-4 text-right font-bold">المواصفات</th>
            {items.map((p) => (
              <th key={p.id} className="p-4 text-right">
                <div className="flex flex-col items-start gap-2">
                  <img src={versionedImage(p.images[0])} alt={p.name} className="h-16 w-16 rounded-lg object-cover" />
                  <span className="font-extrabold">{p.name}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((row, idx) => (
            <tr key={row.label} className={idx % 2 === 0 ? "bg-white" : "bg-paper"}>
              <td className="sticky right-0 z-10 bg-inherit p-4 font-bold text-navy/70">{row.label}</td>
              {items.map((p) => (
                <td key={p.id} className="p-4 text-navy">
                  {row.render(p)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}
