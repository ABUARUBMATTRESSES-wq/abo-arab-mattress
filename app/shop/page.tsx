import ShopPageClient from "./ShopPageClient";


export const metadata = {
  title: "المتجر",
  description: "كل المراتب والمخدات وواقي المرتبة وطبقات التطرية: يانسن، انجلندر، تاكي، فوربد، وندر لاند، سليب هاي ودروم، بمقاسات وأسعار مختلفة وفلاتر بالماركة والمقاس.",
  alternates: { canonical: "/shop" },
};


// ترقيم المتجر: كل صفحة بترندر منتجاتها على السيرفر
export default function ShopPage({ searchParams }: { searchParams?: { page?: string } }) {
  // رقم الصفحة بيتقرأ على السيرفر عشان كل صفحة تترندر بمحتواها من غير جافاسكريبت
  const raw = Number(searchParams?.page ?? "1");
  const page = Number.isFinite(raw) && raw >= 1 && raw <= 50 ? Math.floor(raw) : 1;
  return <ShopPageClient initialPage={page} />;
}

