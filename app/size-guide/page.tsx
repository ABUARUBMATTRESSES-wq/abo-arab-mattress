import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SizeGuideClient from "./SizeGuideClient";

export const metadata: Metadata = {
  title: "دليل المقاسات",
  description: "إزاي تقيس سريرك، وحاسبة بسيطة تعرض مساحة المرتبة داخل الأوضة.",
  alternates: { canonical: "/size-guide" },
};

export default function SizeGuidePage() {
  return (
    <>
      <Header />
      <main className="container-app py-10">
        <SizeGuideClient />
        <section className="mt-12 rounded-2xl bg-navy/5 p-6">
          <h2 className="mb-2 text-xl font-extrabold text-navy">مراتب بمقاس العرض</h2>
          <p className="mb-4 text-sm leading-7 text-navy/70">
            اختار عرض السرير عندك وشوف الموديلات المتاحة بالمقاس ده وأطوالها وأسعارها.
          </p>
          <div className="flex flex-wrap gap-2">
            {[80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200].map((w) => (
              <Link key={w} href={`/size/${w}`} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-navy shadow-sm hover:bg-[#85691a] hover:text-white">
                مقاس {w} سم
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
