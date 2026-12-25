import { redirect } from "next/navigation";

// /shop/page/2 → /shop?page=2 (شكل لينك مقروء لنفس الترقيم)
export default function ShopNumberedPage({ params }: { params: { page: string } }) {
  const n = Number(params.page);
  redirect(Number.isFinite(n) && n >= 2 ? `/shop?page=${Math.floor(n)}` : "/shop");
}
