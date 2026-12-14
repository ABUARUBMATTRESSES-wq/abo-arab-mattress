import { Product } from "./types";

// أقسام المتجر التسعة زي ما حددها صاحب المتجر.
// التصنيف للعرض والفلترة فقط؛ حقول المنتج الداخلية (category) زي ما هي عشان الشحن والطلب ما يتأثروش.
export type SectionSlug =
  | "spring-connected"
  | "spring-pocket"
  | "medical"
  | "pocket-memory"
  | "roll-mattresses"
  | "toppers"
  | "fiber-pillows"
  | "microfiber-pillows"
  | "memory-pillows"
  | "protectors";

export interface Section {
  slug: SectionSlug;
  name: string;
}

export const sections: Section[] = [
  { slug: "spring-connected", name: "مراتب سوست متصلة" },
  { slug: "spring-pocket", name: "مراتب سوست منفصلة" },
  { slug: "medical", name: "مراتب طبي" },
  { slug: "pocket-memory", name: "مراتب سوست منفصلة بطبقة ميموري فوم (فندقية)" },
  { slug: "roll-mattresses", name: "مراتب رول" },
  { slug: "toppers", name: "مراتب تطرية" },
  { slug: "fiber-pillows", name: "مخدات وخدادات فيبر" },
  { slug: "microfiber-pillows", name: "مخدات وخدادات ميكروفايبر بديل ريش النعام (فندقية)" },
  { slug: "memory-pillows", name: "مخدات وخدادات ميموري فوم (طبية)" },
  { slug: "protectors", name: "واقي مراتبة" },
];

function text(p: Product) {
  return [p.name, p.shortDescription, p.springType ?? "", ...p.specs.map((s) => `${s.label} ${s.value}`)].join(" ");
}

export function sectionOf(p: Product): SectionSlug | null {
  const t = text(p);
  const memory = /ميمور[يى]/.test(t);
  if (p.category === "mattresses") {
    const s = p.springType;
    if (s === "سوست متصلة" || s === "مراتب متصلة ألماني" || s === "مراتب متصلة (أمريكي)") return "spring-connected";
    if (s === "سوست منفصلة" || s === "مراتب منفصلة(بوكيت)") return memory ? "pocket-memory" : "spring-pocket";
    if (s === "مراتب رول") return "roll-mattresses";
    return "medical";
  }
  if (p.category === "toppers") return "toppers";
  if (p.category === "protectors") return "protectors";
  if (p.category === "pillows") {
    if (memory) return "memory-pillows";
    if (/ميكرو\s*فيبر|ميكروفيبر|ريش نعام/.test(t)) return "microfiber-pillows";
    if (/فايبر|فيبر|فيرجن/.test(t)) return "fiber-pillows";
    return null;
  }
  return null;
}

export function sectionLabel(p: Product): string | null {
  const slug = sectionOf(p);
  if (!slug) return null;
  const base = sections.find((s) => s.slug === slug)?.name ?? null;

  if (slug === "spring-connected" && /ميمور[يى]/.test(text(p))) return "سوست متصلة بطبقة ميموري فوم (فندقية)";
  return base;
}
