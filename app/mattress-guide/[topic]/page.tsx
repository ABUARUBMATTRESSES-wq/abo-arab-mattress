import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { guides, type Guide } from "@/lib/mattress-guides";
import { formatPrice, products } from "@/lib/products";
import { breadcrumbJsonLd } from "@/lib/seo";
import { versionedImage } from "@/lib/product-images";
import { siteConfig } from "@/lib/config";
import type { Product } from "@/lib/types";

const displayDimensions = (text: string) => text.replace(/\d+ × \d+/g, (size) => `\u2066${size}\u2069`);

// أرقام الشحن والتوصيل بتتكتب عربي زي باقي الموقع
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const toArabicDigits = (text: string) => text.replace(/\d/g, (d) => AR_DIGITS[Number(d)]);
const linkClass = "font-bold text-[#795f19] underline underline-offset-4";
const list: Record<string, string[]> = {
  examples: ["almany", "on-bed-mattress", "pocket-cotton-27"],
  kids: ["retro", "marriott-17", "classic"],
  connected: ["almany", "on-bed-mattress", "classic", "rivera"],
  pocket: ["pocket-cotton-27", "compact-pocket-mattress", "luxury"],
  janssen: ["almany", "pocket-cotton-27"],
  forbed: ["on-bed-mattress", "compact-pocket-mattress"],
  cotton: ["marriott-cotton-17", "marriott-cotton-22", "pocket-cotton-27", "pocket-cotton-30"],
  "foam-memory": ["comfy"],
  "no-springs": ["marriott-17", "new-marriott-15-cm", "comfy", "sleephigh-comfort-care"],
};
const isPocket = (p: Product) => p.springType === "سوست منفصلة" || p.springType === "مراتب منفصلة(بوكيت)";

function items(key: string, guide: Guide) {
  return products.filter((p) => {
    if (p.category !== "mattresses") return false;
    if (list[key]) return list[key].includes(p.slug);
    if (key === "all") return !["top-mattress-25-cm-27-cm", "caress", "caress-pillow-top", "city-15"].includes(p.slug);
    if (key === "hotel") return isPocket(p) && /ميمور[يى]\s*فوم/.test(p.name);
    if (key === "latex") return isPocket(p) && /لاتكس/.test(p.name);
    if (key === "roll") return p.springType === "مراتب رول";
    if (key === "rebound") return p.springType === "إسفنج مضغوط" && !/طبي/.test(p.name);
    return false;
  }).flatMap((p) => {
    const variants = p.variantPrices.filter((v) => v.price > 0 && (!guide.sizeIds || guide.sizeIds.includes(v.sizeId)));
    if (!variants.length) return [];
    const best = [...variants].sort((a, b) => a.price - b.price)[0];
    const candidateSizes = guide.prices ? [best.sizeId] : Array.from(new Set(variants.map((v) => v.sizeId)));
    const sizes = p.sizes.filter((s) => candidateSizes.includes(s.id)).slice(0, 4).map((s) => s.label);
    const candidateHeights = guide.prices ? [best.heightId] : Array.from(new Set(variants.filter((v) => candidateSizes.includes(v.sizeId)).map((v) => v.heightId)));
    const heights = p.heights.filter((h) => candidateHeights.includes(h.id) && h.cm > 0).map((h) => h.label);
    const href = guide.prices ? `/product/${p.slug}?${new URLSearchParams({ size: best.sizeId, height: best.heightId })}` : `/product/${p.slug}`;
    const type = /^مراتب متصلة/.test(p.springType ?? "") ? "سوست متصلة" : p.springType;
    return [{p, best, sizes, heights, href, type}];
  }).sort((a, b) => guide.prices ? a.best.price - b.best.price : 0);
}

export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ topic: g.slug }));
export function generateMetadata({params}: {params: {topic: string}}): Metadata {
  const g = guides.find((item) => item.slug === params.topic);
  return g ? {title: g.title, description: g.intro, alternates: {canonical: `/mattress-guide/${g.slug}`}} : {};
}

export default function MattressGuide({params}: {params: {topic: string}}) {
  const guide = guides.find((g) => g.slug === params.topic);
  if (!guide) notFound();
  const path = `/mattress-guide/${guide.slug}`;
  const crumbs = breadcrumbJsonLd([{name: "الرئيسية", path: "/"}, {name: "دليل المراتب", path: "/mattress-guide"}, {name: guide.title, path}]);
  return <><Header /><main className="container-app py-10">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(crumbs).replace(/</g, "\\u003c")}} />
    <div className="mx-auto max-w-5xl">
      <nav className="mb-6 text-sm text-navy/70" aria-label="مسار التنقل"><Link href="/" className={linkClass}>الرئيسية</Link> / <Link href="/mattress-guide" className={linkClass}>دليل المراتب</Link></nav>
      <div className="rounded-3xl bg-navy px-5 py-8 text-white sm:px-9 sm:py-10">
        <p className="mb-3 text-sm font-extrabold text-gold">دليل أبو عرب للمراتب</p>
        <h1 className="max-w-3xl text-2xl font-extrabold leading-relaxed sm:text-4xl sm:leading-relaxed">{guide.title}</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-white/90">{displayDimensions(guide.intro)}</p>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {guide.sections.map(([heading, text]) => <section key={heading} className="card p-5 sm:p-6"><h2 className="text-lg font-extrabold text-navy">{heading}</h2><p className="mt-2 leading-8 text-navy/80">{displayDimensions(guide.slug === "cairo-delivery" && heading === "التوصيل بيتحسب إزاي؟" ? toArabicDigits(text) : text)}</p></section>)}
      </div>
      {guide.groups?.map(([name, key]) => { const rows = items(key, guide); return rows.length > 0 && <section className="mt-10" key={key}>
        <h2 className="mb-3 text-xl font-extrabold text-navy">{displayDimensions(name)}</h2>
        {guide.prices && <p className="mb-4 text-sm leading-7 text-navy/75">الأسعار من الكتالوج للاختيار الموضح، من غير الشحن.</p>}
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rows.map(({p, best, sizes, heights, href, type}) => <li key={p.id} className="card p-4">
          <Link href={href} className="flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">
            {p.images[0] && <img src={versionedImage(p.images[0])} alt="" width={72} height={72} loading="lazy" className="h-[72px] w-[72px] shrink-0 rounded-lg bg-navy/5 object-contain" />}
            <span className={`${linkClass} leading-7`}>{p.name}</span>
          </Link>
          <p className="mt-3 text-sm leading-7 text-navy/80">{type && <span className="block">{type}</span>}{sizes.length > 0 && <span className="block">{guide.prices ? "المقاس" : "أمثلة مقاسات"}: {sizes.map((s, i) => <span key={s}>{i > 0 && <span className="text-navy/40"> · </span>}<bdi dir="ltr">{s}</bdi></span>)} سم</span>}{heights.length > 0 && <span className="block">الارتفاع: {heights.join("، ")}</span>}</p>
          {guide.prices && <p className="mt-2 font-extrabold text-navy">{formatPrice(best.price)} {siteConfig.currency}</p>}
        </li>)}</ul>
      </section>; })}
      <nav className="mt-10 flex flex-wrap gap-3" aria-label="روابط مفيدة">{guide.links?.map(([name, href]) => <Link key={href} href={href} className="rounded-full border border-navy/20 px-4 py-2 text-sm font-extrabold text-navy hover:border-gold">{name}</Link>)}<Link href="/shop?category=mattresses" className="btn-gold">كل المراتب</Link></nav>
    </div>
  </main><Footer /></>;
}
