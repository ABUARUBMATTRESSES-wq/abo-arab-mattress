import type { Product } from "./types";

// ============================================================
// أدوات SEO مشتركة: روابط مطلقة، مسار تنقّل، ووصف منتج من حقائق الكتالوج فقط.
// كل القيم هنا مشتقة من بيانات الموقع نفسها — مفيش أي معلومة مضافة من برّه.
// ============================================================

export const SITE_URL = "https://abo-arab-mattress.pages.dev";
export const BRAND_NAME = "مراتب و مفروشات أبو عرب";

export function absUrl(path: string): string {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export type Crumb = { name: string; path: string };

export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absUrl(item.path),
    })),
  };
}

// وصف ميتا للمنتج من حقائق الكتالوج: النوع، الارتفاعات، عدد المقاسات، الضمان.
// بيستخدم لما يكون الوصف الحالي قصير (أقل من ٧٠ حرف) أو مكرر بين أكتر من منتج.
export function productMetaDescription(product: Product, base?: string, maxLength = 158): string {
  const heights = Array.from(new Set(product.heights.map((h) => h.cm).filter((cm) => cm > 0))).sort((a, b) => a - b);
  const facts: string[] = [];
  if (product.springType) facts.push(product.springType);
  if (heights.length === 1) facts.push(`ارتفاع ${heights[0]} سم`);
  else if (heights.length > 1) facts.push(`ارتفاعات من ${heights[0]} لـ${heights[heights.length - 1]} سم`);
  if (product.sizes.length > 1) facts.push(product.sizes.length <= 10 ? `${product.sizes.length} مقاسات` : `${product.sizes.length} مقاس`);
  else if (product.sizes.length === 1 && product.sizes[0].label !== "قياسي") facts.push(`مقاس ${product.sizes[0].label}`);
  if (product.warrantyYears > 0) facts.push(`ضمان ${product.warrantyYears} سنين`);

  let extra = base && base.trim() && base.trim() !== product.name.trim() ? base.trim().replace(/[.\s]+$/, "") : "";
  if (extra.startsWith(product.name)) extra = extra.slice(product.name.length).replace(/^[،:\s-]+/, "");
  const tail = " في معرض أبو عرب للمراتب، مدينة نصر.";
  let head = product.name;
  if (facts.length) head += `، ${facts.join("، ")}`;
  if (extra) head += `: ${extra}`;
  let out = head + "." + tail;
  if (out.length > maxLength) out = head + ".";
  if (out.length > maxLength) {
    const cut = out.slice(0, maxLength - 1);
    out = `${cut.slice(0, cut.lastIndexOf(" "))}…`;
  }
  return out;
}
