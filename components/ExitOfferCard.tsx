"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { buildWhatsappLink } from "@/lib/config";
import { isPromoActive, promoCategories } from "@/lib/promotions";

// كارت الخروج: بيظهر لما الزائر يبقى خارج فعلاً (المؤشر يطلع من فوق على الديسكتوب،
// أو سكرول لفوق بقوة / زر الرجوع على الموبايل). مش بيظهر لو كارت الدخول ظهر في
// نفس الجلسة، ومش بيظهر تاني لنفس الزائر لمدة 7 أيام.
// على الموبايل بيتحط في مسار الصفحة تحت الهيدر ومش بيغطي شبكة المنتجات،
// وعلى الديسكتوب بيبقى كارت صغير تحت على اليمين.
const DISMISS_KEY = "aboarab-exit-offer-dismissed-until";
const ENTRY_SHOWN_KEY = "aboarab-offer-card-shown";
const EXIT_SHOWN_KEY = "aboarab-exit-offer-shown";
const DISMISS_DAYS = 7;

type Mode = "hidden" | "inline" | "floating";

export default function ExitOfferCard() {
  const [mode, setMode] = useState<Mode>("hidden");
  const inlineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isPromoActive()) return;

    try {
      const until = Number(window.localStorage.getItem(DISMISS_KEY) ?? 0);
      if (Number.isFinite(until) && Date.now() < until) return;
      if (window.sessionStorage.getItem(EXIT_SHOWN_KEY) === "1") return;
      // كارت الدخول ظهر في الجلسة دي: مفيش كارت خروج فوقه
      if (window.sessionStorage.getItem(ENTRY_SHOWN_KEY) === "1") return;
    } catch {
      // لو التخزين مقفول، منعرضش كارت الخروج أحسن
      return;
    }

    let done = false;
    let lastY = window.scrollY;
    let upBurst = 0;
    let downTotal = 0;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    const cleanups: Array<() => void> = [];

    const fire = (next: Mode) => {
      if (done) return;
      done = true;
      try {
        window.sessionStorage.setItem(EXIT_SHOWN_KEY, "1");
      } catch {
        // تجاهل
      }
      cleanups.forEach((fn) => fn());
      setMode(next);
    };

    const onMouseOut = (e: MouseEvent) => {
      if (e.relatedTarget) return;
      if (e.clientY > 0) return;
      fire("floating");
    };

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      if (delta < 0) {
        upBurst += -delta;
        if (downTotal > 350 && upBurst > 250) fire("inline");
      } else if (delta > 0) {
        downTotal += delta;
        upBurst = 0;
      }
    };

    const onPopState = () => {
      fire("inline");
      try {
        window.history.pushState({ aboarabExitGuard: 1 }, "");
      } catch {
        // تجاهل
      }
    };

    if (isTouch) {
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
      try {
        window.history.pushState({ aboarabExitGuard: 1 }, "");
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
  }, []);

  useEffect(() => {
    if (mode === "inline" && inlineRef.current) {
      inlineRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [mode]);

  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_DAYS * 24 * 60 * 60 * 1000));
    } catch {
      // تجاهل
    }
    setMode("hidden");
  };

  if (mode === "hidden") return null;

  const maxRate = Math.max(...promoCategories.map((c) => c.rate));
  const rateLabel = maxRate.toLocaleString("ar-EG");
  const whatsapp = buildWhatsappLink("السلام عليكم، شفت عرض آخر السنة على الموقع وحابب أستفيد منه قبل ما أمشي.");

  const body = (
    <div className="flex items-start gap-3 rounded-2xl border border-gold/50 bg-navy p-4 text-white shadow-xl">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold text-gold sm:text-base">استنى، لسه فيه خصم لحد {rateLabel}٪</p>
        <p className="mt-1 text-xs leading-6 text-white/80 sm:text-sm">
          عروض الشتاء على مراتب ومخدات مختارة. تحب تشوفها؟
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Link
            href="/offers"
            className="inline-flex min-h-11 items-center rounded-full bg-gold px-4 py-1.5 text-xs font-extrabold text-navy transition hover:bg-gold/90 sm:text-sm"
          >
            شوف العروض
          </Link>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-white/10 sm:text-sm"
          >
            كلمنا واتساب
          </a>
        </div>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="إغلاق كارت العرض"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );

  if (mode === "inline") {
    return (
      <div ref={inlineRef} className="container-app pt-3 sm:hidden">
        {body}
      </div>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 hidden w-[360px] sm:block">
      {body}
    </div>
  );
}
