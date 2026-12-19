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
    <div className="container-app pt-2">
      <div className="flex items-center gap-2 rounded-xl border border-gold/50 bg-navy px-3 py-1.5 text-white sm:gap-3 sm:px-4">
        <p className="min-w-0 flex-1 text-xs font-bold leading-5 sm:text-sm">
          <span className="font-extrabold text-gold">عروض الشتاء:</span> لحد {maxRate.toLocaleString("ar-EG")}٪ على مراتب ومخدات مختارة.
        </p>
        <Link
          href="/offers"
          className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-gold px-3.5 text-xs font-extrabold text-navy transition hover:bg-gold/90 sm:text-sm"
        >
          شوف العروض
        </Link>
        <button
          type="button"
          onClick={dismiss}
          aria-label="إغلاق كارت العروض"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
