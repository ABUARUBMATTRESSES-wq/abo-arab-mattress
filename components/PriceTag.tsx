import { computeDiscountPercent, formatPrice } from "@/lib/catalog-helpers";
import { siteConfig } from "@/lib/config";

export default function PriceTag({
  price,
  originalPrice,
  size = "md",
}: {
  price: number;
  originalPrice: number;
  size?: "sm" | "md" | "lg";
}) {
  const hasDiscount = originalPrice > price;
  const discountPercent = computeDiscountPercent(originalPrice, price);

  const priceClass = size === "lg" ? "text-[34px] leading-none" : size === "md" ? "text-[19px] leading-none" : "text-base";
  const originalClass = size === "lg" ? "text-base" : "text-[13px]";

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className={`whitespace-nowrap font-extrabold text-navy ${priceClass}`}>
        {formatPrice(price)} <span className="text-xs font-bold text-navy/70">{siteConfig.currency}</span>
      </span>
      {hasDiscount && (
        <>
          <span className={`whitespace-nowrap font-semibold text-navy/70 line-through decoration-navy/50 ${originalClass}`}>{formatPrice(originalPrice)}</span>
          <span className="whitespace-nowrap text-[11px] font-extrabold text-gold-dark">خصم {discountPercent}%</span>
        </>
      )}
    </div>
  );
}
