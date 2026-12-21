"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X, Tag } from "lucide-react";
import { isPromoActive, promoCategories } from "@/lib/promotions";

// كارت عرض آخر السنة: بيظهر مرة واحدة للزائر تحت الهيدر، بيتقفل بضغطة،
// ومش بيرجع لنفس الزائر لمدة 7 أيام. سطر واحد هادي بدل بلوك كبير بيزق الصفحة.
const STORAGE_KEY = "aboarab-offer-card-dismissed-until";
const DISMISS_DAYS = 7;

export default function OfferCard() {
  // بنرسمه من السيرفر لو العرض شغال، عشان مكانه يتحجز قبل الرسم وميعملش CLS.
  const [visible, setVisible] = useState(() => isPromoActive());

  useEffect(() => {
    if (!isPromoActive()) { setVisible(false); return; }
    try {
      const until = Number(window.localStorage.getItem(STORAGE_KEY) ?? 0);
      if (Number.isFinite(until) && Date.now() < until) { setVisible(false); return; }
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
      <div className="flex items-center justify-center gap-3 rounded-2xl border border-gold/40 bg-[#FBF7EC] px-4 py-2.5">
        <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold-dark sm:flex">
          <Tag size={16} aria-hidden="true" />
        </span>
        <p className="min-w-0 flex-1 text-[13px] font-bold leading-5 text-navy sm:flex-none sm:text-sm sm:leading-6">
          <span className="font-extrabold">عروض الشتاء</span> — لحد {maxRate.toLocaleString("ar-EG")}٪
          <span className="hidden sm:inline"> على مراتب ومخدات مختارة من أبو عرب</span>.
        </p>
        <Link
          href="/offers"
          className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-navy px-4 text-xs font-extrabold text-white transition hover:bg-navy-light sm:text-[13px]"
        >
          شوف العروض
        </Link>
        <button
          type="button"
          onClick={dismiss}
          aria-label="إغلاق كارت العروض"
          className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-navy/70 transition hover:bg-navy/5 hover:text-navy"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
