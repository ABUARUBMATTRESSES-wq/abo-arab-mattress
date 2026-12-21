import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { guides } from "@/lib/mattress-guides";

export const metadata: Metadata = { title: "دليل شراء المراتب: الأنواع والأسعار والمقاسات", description: "اختار مرتبة من كتالوج أبو عرب: قارن السوست والفوم، راجع الأسعار والمقاسات، واعرف مكان المعرض وخيارات التوصيل.", alternates: {canonical: "/mattress-guide"} };
const groups = {
  "المعرض والتوصيل": [["معرض المراتب في مدينة نصر", "/showroom"], ["", "cairo-delivery"]],
  "اختار قبل ما تشتري": [["", "prices"], ["", "kids-sizes"], ["", "hotel-style"], ["إزاي تختار أفضل مرتبة ليك؟", "/advisor"], ["دليل المقاسات", "/size-guide"]],
  "أنواع المراتب": [["", "connected-springs"], ["", "pocket-springs"], ["", "memory-foam"], ["", "no-springs"], ["", "latex"], ["", "roll-mattresses"], ["", "cotton-mattresses"], ["المراتب الطبية حسب وصف الكتالوج", "/medical-mattresses"], ["مخدات فايبر وميموري فوم", "/pillows"]],
  "العناية والاختيار": [["", "mattress-care"], ["", "foam-types"], ["", "brands-compare"], ["", "showroom-test"]],
  "مقارنات": [["", "connected-vs-pocket"], ["", "memory-foam-vs-springs"], ["", "forbed-vs-janssen"]],
};
export default function GuideIndex() {
  return <><Header/><main className="container-app py-10"><div className="mx-auto max-w-5xl">
    <h1 className="section-title mb-3">دليل شراء المراتب</h1>
    <p className="mx-auto max-w-2xl text-center leading-8 text-navy/75">ابدأ بالمقاس، قارن نوع السوست والخامات، وبعدها شوف موديلات وأسعار من الكتالوج.</p>
    <div className="mt-8 grid gap-4 sm:grid-cols-2">{Object.entries(groups).map(([heading, links]) => <section key={heading} className="card p-5 sm:p-7"><h2 className="mb-4 text-xl font-extrabold text-navy">{heading}</h2><ul className="space-y-3">{links.map(([label, path]) => <li key={path}><Link className="font-bold leading-7 text-[#795f19] underline underline-offset-4" href={path.startsWith("/") ? path : `/mattress-guide/${path}`}>{label || guides.find((g) => g.slug === path)?.title}</Link></li>)}</ul></section>)}</div>
  </div></main><Footer/></>;
}
