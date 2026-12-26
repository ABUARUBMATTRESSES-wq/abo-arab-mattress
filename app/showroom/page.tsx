import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ShowroomBooking from "@/components/ShowroomBooking";

export const metadata: Metadata = {
  title: "معرض مراتب في مدينة نصر | مول فرنتشر تاون",
  description: "زور معرض أبو عرب للمراتب في مول فرنتشر تاون، الدور الرابع، بشارع حسن المأمون أمام النادي الأهلي بمدينة نصر، أو اطلب توصيل للقاهرة والجيزة.",
  alternates: { canonical: "/showroom" },
};

const ADDRESS = "123 حسن المأمون أمام النادي الأهلي مول فرنتشر تاون - الدور الرابع معرض ابوعرب للمراتب مدينة نصر";
const MAPS_URL = "https://maps.app.goo.gl/SLcSHpZFfDi7EJq49";

const linkClass = "font-bold text-[#85691a] underline underline-offset-4";

export default function ShowroomPage() {
  return (
    <>
      <Header />
      <main className="container-app py-14">
        <div className="mx-auto max-w-3xl">
          <div className="mb-10 text-center">
            <h1 className="section-title">معرض أبو عرب للمراتب في مدينة نصر</h1>
            <p className="mt-3 leading-8 text-navy/75">مول فرنتشر تاون، الدور الرابع، شارع حسن المأمون، قدام النادي الأهلي.</p>
          </div>
          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { src: "/img/showroom-1.webp", alt: "ركن المراتب داخل معرض أبو عرب", w: 1000, h: 677 },
              { src: "/img/showroom-2.webp", alt: "عرض المراتب على الحوامل في المعرض", w: 1000, h: 506 },
              { src: "/img/showroom-3.webp", alt: "مدخل المعرض والنباتات الداخلية", w: 1000, h: 677 },
              { src: "/img/showroom-4.webp", alt: "واجهة معرض أبو عرب الزجاجية من بره", w: 1000, h: 677 },
            ].map((img) => (
              <img key={img.src} src={img.src} alt={img.alt} width={img.w} height={img.h} loading="lazy" decoding="async" className="h-40 w-full rounded-2xl object-cover sm:h-44" />
            ))}
          </div>
          <div className="card space-y-6 p-6 sm:p-8">
            <div className="flex gap-3">
              <MapPin className="mt-1 shrink-0 text-gold-dark" size={22} aria-hidden="true" />
              <div>
                <h2 className="font-extrabold text-navy">العنوان</h2>
                <p className="mt-1 leading-8 text-navy/80">{ADDRESS}</p>
                <a href={MAPS_URL} target="_blank" rel="noreferrer" className="btn-gold mt-4 inline-block">افتح الموقع على الخريطة</a>
              </div>
            </div>
            <section className="border-t border-navy/10 pt-5">
              <h2 className="font-extrabold text-navy">قبل ما تيجي المعرض</h2>
              <p className="mt-2 leading-8 text-navy/80">المواعيد يوميًا من 12 ظهرًا لحد 10 مساءً. قيس عرض وطول سريرك من جوه قبل الزيارة، ولو عايز تشوف موديل بعينه اسألنا الأول إذا كان موجود للعرض أو الاستلام.</p>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                <li><Link href="/brand/janssen" className={linkClass}>مراتب يانسن</Link></li>
                <li><Link href="/brand/taki" className={linkClass}>مراتب تاكي</Link></li>
                <li><Link href="/brand/englander" className={linkClass}>مراتب انجلندر</Link></li>
                <li><Link href="/brand/forbed" className={linkClass}>مراتب فوربد</Link></li>
                <li><Link href="/brand/wonderland" className={linkClass}>مراتب وندر لاند</Link></li>
                <li><Link href="/brand/sleephigh" className={linkClass}>مراتب سليب هاي</Link></li>
                <li><Link href="/brand/drom" className={linkClass}>مراتب دروم</Link></li>
                <li><Link href="/mattress-guide/cairo-delivery" className={linkClass}>توصيل للبيت في القاهرة والجيزة</Link></li>
              </ul>
            </section>
            <ShowroomBooking />
            <p className="border-t border-navy/10 pt-4 text-sm text-navy/70">
              للتواصل: <Link href="/contact" className={linkClass}>صفحة تواصل معنا</Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
