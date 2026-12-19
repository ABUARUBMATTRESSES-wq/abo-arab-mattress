import Link from "next/link";
import { ShoppingBag, MessageCircle, Ruler } from "lucide-react";
import { buildWhatsappLink } from "@/lib/config";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-navy">
      <img
        src="/img/5-hero-bedroom.webp"
        srcSet="/img/15-5-hero-bedroom-600.webp 600w, /img/5-hero-bedroom.webp 900w"
        sizes="100vw"
        alt="غرفة نوم"
        width={900}
        height={600}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* كحلي على ناحية الكلام عشان النص يبان، والصورة تفضل واضحة */}
      <div className="absolute inset-0 bg-gradient-to-l from-navy/90 via-navy/65 to-navy/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent" />

      <div className="container-app relative flex min-h-[420px] items-center py-14 sm:min-h-[460px] lg:min-h-[560px] lg:py-24">
        <div className="max-w-xl animate-fade-up text-center sm:text-right">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-gold">تصفح منتجات أبو عرب</p>
          <h1 className="mt-4 text-[34px] font-extrabold leading-[1.15] text-white sm:text-5xl lg:text-[56px]">
            نوم ملكي...
            <span className="block text-gold">يليق بيك</span>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-[15px] leading-8 text-white/80 sm:mx-0">
            مراتب ومفروشات أبو عرب. تصفح المراتب والمخدات وواقي المرتبة وطبقات التطرية، واختار الموديل والمقاس المناسب ليك.
          </p>
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Link href="/shop" className="btn-gold">
              <ShoppingBag size={20} aria-hidden="true" /> تسوق الآن
            </Link>
            <a
              href={buildWhatsappLink("السلام عليكم، حابب أعرف تفاصيل أكتر عن المراتب 🙏")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/25 px-7 text-[15px] font-bold text-white transition hover:border-white/60 hover:bg-white/5"
            >
              <MessageCircle size={20} aria-hidden="true" /> اطلب عبر واتساب
            </a>
          </div>
          <p className="mt-6 inline-flex items-center gap-2 text-[13px] font-bold text-white/70">
            <Ruler size={16} className="text-gold" aria-hidden="true" />
            بننفّذ مقاسات خاصة حسب الطلب
          </p>
        </div>
      </div>
    </section>
  );
}
