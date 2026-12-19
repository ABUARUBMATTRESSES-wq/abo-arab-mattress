"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { isPromoActive, promoCategories } from "@/lib/promotions";

// كارت عرض آخر السنة: بيظهر مرة واحدة للزائر تحت الهيدر، بيتقفل بضغطة،
// ومش بيرجع لنفس الزائر لمدة 7 أيام. مش ثابت على الشاشة ومش بيغطي أي حاجة.
const STORAGE_KEY = "aboarab-offer-card-dismissed-until";
const DISMISS_DAYS = 7;

export default function OfferCard() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isPromoActive()) return;
    try {
      const until = Number(window.localStorage.getItem(STORAGE_KEY) ?? 0);
      if (Number.isFinite(until) && Date.now() < until) return;
    } catch {
      // لو التخزين مقفول في المتصفح، نعرض الكارت من غير ما نقفل
    }
    try {
      window.sessionStorage.setItem("aboarab-offer-card-shown", "1");
    } catch {
      // تجاهل
    }
    setVisible(true);
  }, []);

  const dismiss = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(Date.now() + DISMISS_DAYS * 24 * 60 * 60 * 1000));
    } catch {
      // تجاهل: الكارت بيتقفل في الصفحة الحالية على الأقل
    }
    setVisible(false);
  };

  if (!visible) return null;

  const maxRate = Math.max(...promoCategories.map((c) => c.rate));

  return (
    <div className="container-app pt-3">
      <div className="flex items-start gap-3 rounded-2xl border border-gold/50 bg-navy p-4 text-white">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold text-gold sm:text-base">خصومات آخر السنة وبداية السنة الجديدة</p>
          <p className="mt-1 text-xs leading-6 text-white/80 sm:text-sm">
            لحد {maxRate.toLocaleString("ar-EG")}٪ على مراتب ومخدات مختارة من أبو عرب.
          </p>
          <Link
            href="/offers"
            className="mt-2 inline-flex items-center rounded-full bg-gold px-4 py-1.5 text-xs font-extrabold text-navy transition hover:bg-gold/90 sm:text-sm"
          >
            شوف العروض
          </Link>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="إغلاق كارت العروض"
          className="shrink-0 rounded-full p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
