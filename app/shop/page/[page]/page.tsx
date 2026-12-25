import ShopPageClient from "../../ShopPageClient";

// المشروع بيتبني static export، فالترقيم لازم صفحات ثابتة: /shop/page/2 ... /shop/page/12
// ١٢١ منتج ÷ ٢٤ في الصفحة = ٦ صفحات، فمفيش صفحات فاضية
const PAGES = Array.from({ length: 5 }, (_, i) => String(i + 2));

export function generateStaticParams() {
  return PAGES.map((page) => ({ page }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: { page: string } }) {
  return {
    title: `المتجر - صفحة ${params.page}`,
    alternates: { canonical: params.page === "2" ? "/shop/page/2" : `/shop/page/${params.page}` },
  };
}

export default function ShopNumberedPage({ params }: { params: { page: string } }) {
  const n = Number(params.page);
  return <ShopPageClient initialPage={Number.isFinite(n) && n >= 2 ? Math.floor(n) : 2} />;
}
