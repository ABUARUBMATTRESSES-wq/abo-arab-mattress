import ShopPageClient from "./ShopPageClient";


export const metadata = {
  title: "المتجر",
  description: "كل المراتب والمخدات وواقي المرتبة وطبقات التطرية: يانسن، انجلندر، تاكي، فوربد، وندر لاند، سليب هاي ودروم، بمقاسات وأسعار مختلفة وفلاتر بالماركة والمقاس.",
  alternates: { canonical: "/shop" },
};


export default function ShopPage() {
  return <ShopPageClient initialPage={1} />;
}
