import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { buildWhatsappLink } from "@/lib/config";

export const metadata: Metadata = {
  title: { absolute: "ضمان 10 سنين ضد عيوب الصناعة | أبوعرب للمراتب" },
  description: "ضمان 10 سنين على المراتب ضد عيوب الصناعة: بيغطي عيوب السوست والإسفنج، ومش بيغطي الاستهلاك الطبيعي والبقع والحرق والقطع وسوء الاستخدام والمقاسات الخاصة.",
  alternates: { canonical: "/warranty-policy" },
};

const linkClass = "font-bold text-[#85691a] underline underline-offset-4";

export default function WarrantyPolicyPage() {
  return (
    <>
      <Header />
      <main className="container-app py-14">
        <div className="mx-auto max-w-3xl">
          <div className="mb-10 text-center">
            <h1 className="section-title">الضمان</h1>
          </div>
          <div className="card p-6 sm:p-8">
            <p className="text-lg font-extrabold text-navy">ضمان 10 سنين على المراتب ضد عيوب الصناعة.</p>

            <h2 className="mt-8 text-lg font-extrabold text-navy">الضمان بيغطي:</h2>
            <ul className="mt-3 list-disc space-y-2 pr-6 leading-8 text-navy/80">
              <li>عيوب الصناعة في السوست والإسفنج.</li>
              <li>أي عيب في التصنيع يظهر مع الاستخدام الطبيعي.</li>
            </ul>

            <h2 className="mt-8 text-lg font-extrabold text-navy">الضمان مش بيغطي:</h2>
            <ul className="mt-3 list-disc space-y-2 pr-6 leading-8 text-navy/80">
              <li>الاستهلاك الطبيعي، زي طبع الجسم وخشونة القماش مع الوقت.</li>
              <li>البقع والحرق والقطع.</li>
              <li>سوء الاستخدام.</li>
              <li>المقاسات الخاصة.</li>
            </ul>

            <h2 className="mt-8 text-lg font-extrabold text-navy">إزاي تطالب بالضمان:</h2>
            <p className="mt-3 leading-8 text-navy/80">
              كلّمنا على واتساب{" "}
              <a href={buildWhatsappLink("السلام عليكم، حابب أطالب بالضمان")} target="_blank" rel="noreferrer" className={linkClass}>01551600820</a>
              ، ومعاك فاتورة الشراء.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
