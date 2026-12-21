import { products } from "./products";
import { brands } from "./brands";
import type { SearchItem } from "./search";

// فهرس خفيف للاقتراحات الفورية — بيتحمّل عند أول استخدام لخانة البحث بس
export const searchIndex: SearchItem[] = [
  ...products.map((p) => ({
    label: p.name,
    href: `/product/${p.slug}`,
    kind: "منتج" as const,
    keys: [p.springType ?? "", p.shortDescription ?? "", p.category, ...p.sizes.map((s) => s.label), ...p.specs.map((s) => s.value)].join(" "),
  })),
  ...brands.map((b) => ({
    label: b.name,
    href: `/brand/${b.id}`,
    kind: "براند" as const,
    keys: b.keywords.join(" "),
  })),
  ...[80, 90, 100, 120, 140, 150, 160, 170, 180, 200].map((width) => ({
    label: `مراتب مقاس ${width} سم`,
    href: `/size/${width}`,
    kind: "مقاس" as const,
    keys: `${width} مقاس عرض مرتبة`,
  })),
];
