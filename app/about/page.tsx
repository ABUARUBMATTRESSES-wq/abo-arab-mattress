import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import { buildWhatsappLink } from "@/lib/config";

export const metadata: Metadata = {
  title: "من نحن",
  description: "معرض أبو عرب للمراتب في فرنتشر تاون: مراتب يانسن وإنجلندر وتاكي وفوربد ووندر لاند وسليب هاي ودروم، وتنفيذ مقاسات خاصة حسب الطلب.",
  alternates: { canonical: "/about" },
};

const linkClass = "font-bold text-[#85691a] underline underline-offset-4";

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="container-app py-14">
        <div className="mx-auto max-w-3xl">
          <div className="mb-10 text-center">
            <h1 className="section-title">من نحن</h1>
          </div>
          <div className="card p-6 sm:p-8">
            <h2 className="text-lg font-extrabold text-navy">معرض أبو عرب للمراتب</h2>
            <p className="mt-2 leading-8 text-navy/80">
              معرض مراتب ومفروشات في فرنتشر تاون. نعرض مراتب يانسن، إنجلندر، تاكي، فوربد، وندر لاند، سليب هاي ودروم، وننفّذ مقاسات خاصة حسب الطلب.
            </p>
            <ul className="mt-6 list-disc space-y-3 pr-6 leading-8 text-navy/80">
              <li>العنوان: 123 حسن المأمون، أمام النادي الأهلي، مول فرنتشر تاون، الدور الرابع — معرض ابوعرب للمراتب، مدينة نصر.</li>
              <li>المواعيد: يوميا من 12 ظهرا حتى 10 مساء.</li>
              <li>
                واتساب:{" "}
                <a href={buildWhatsappLink("السلام عليكم، حابب أستفسر")} target="_blank" rel="noreferrer" className={linkClass}>01551600820</a>
              </li>
              <li>
                هاتف:{" "}
                <a href="tel:01551600820" className={linkClass}>
                  01551600820
                </a>
                {" "}أو{" "}
                <a href="tel:01002405715" className={linkClass}>
                  01002405715
                </a>
              </li>
            </ul>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3">
            {[
              { src: "/img/showroom-1.webp", alt: "ركن المراتب داخل معرض أبو عرب", w: 1000, h: 677 },
              { src: "/img/showroom-4.webp", alt: "واجهة معرض أبو عرب من بره", w: 1000, h: 677 },
            ].map((img) => (
              <img key={img.src} src={img.src} alt={img.alt} width={img.w} height={img.h} loading="lazy" decoding="async" className="h-40 w-full rounded-2xl object-cover sm:h-52" />
            ))}
          </div>
          <p className="mt-6 text-center leading-8 text-navy/80">
            تحب تشوف المعرض وانت واقف في مكانك؟{" "}
            <Link href="/showroom" className={linkClass}>صور المعرض والعنوان والمواعيد</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
