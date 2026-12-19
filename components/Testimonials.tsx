import { Star, Quote } from "lucide-react";
import { testimonials } from "@/lib/products";

export default function Testimonials() {
  if (testimonials.length === 0) return null;
  return (
    <section className="container-app py-14 sm:py-16">
      <div className="mb-8">
        <p className="section-kicker">تقييمات</p>
        <h2 className="section-title mt-2">آراء عملائنا</h2>
        <p className="section-sub">تجارب حقيقية من عملاء وثقوا في أبو عرب</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {testimonials.map((t) => (
          <div key={t.name} className="flex flex-col gap-3 rounded-2xl border border-navy/10 bg-white p-5">
            <Quote size={20} className="text-gold" />
            <p className="text-[13px] leading-7 text-navy/75">{t.comment}</p>
            <div className="mt-auto flex items-center justify-between pt-1">
              <div>
                <p className="text-[13px] font-extrabold text-navy">{t.name}</p>
                <p className="text-[11px] text-navy/70">{t.location}</p>
              </div>
              <div className="flex gap-0.5">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} size={13} className="fill-gold text-gold" />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
