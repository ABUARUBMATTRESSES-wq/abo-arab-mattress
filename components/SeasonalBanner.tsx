import Link from "next/link";
import { isPromoActive, promoCategories } from "@/lib/promotions";

// شريط حملة آخر السنة: بيتظهر فوق كل صفحات الموقع (جوه الهيدر) لحد 7 يناير 2027،
// وبعد كده بيختفي لوحده مع أول بناء جديد للموقع.
export default function SeasonalBanner() {
  if (!isPromoActive()) return null;
  const maxRate = Math.max(...promoCategories.map((c) => c.rate));

  return (
    <div className="bg-gold text-navy">
      <div className="container-app flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-sm font-bold sm:text-base">
        <span>
          خصومات آخر السنة لحد ٧ يناير — لحد {maxRate.toLocaleString("ar-EG")}٪ على مراتب ومخدات مختارة
        </span>
        <Link
          href="/offers"
          className="rounded-full bg-navy px-3 py-1 text-xs font-bold text-gold transition hover:bg-navy/90 sm:text-sm"
        >
          شوف العروض
        </Link>
      </div>
    </div>
  );
}
