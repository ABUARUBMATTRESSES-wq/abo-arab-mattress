import type { Product, VariantPrice } from "./types";

// دوال وبيانات لا تعتمد على كتالوج المنتجات، منفصلة عشان صفحات الواجهة ما تحمّلش الكتالوج كله.

export function getVariant(product: Product, sizeId: string, heightId: string): VariantPrice | undefined {
  return product.variantPrices.find((v) => v.sizeId === sizeId && v.heightId === heightId);
}

export function computeDiscountPercent(original: number, price: number): number {
  if (original <= 0) return 0;
  return Math.round(((original - price) / original) * 100);
}

export function formatPrice(value: number): string {
  return value.toLocaleString("ar-EG");
}

// أرقام عربية للعرض بس (مش بيغيّر بيانات الكتالوج)
export function arabicDigits(text: string): string {
  const AR = "٠١٢٣٤٥٦٧٨٩";
  return text.replace(/\d/g, (d) => AR[Number(d)]);
}

// المقاسات المتاحة مجمّعة بالعرض بدل سطر أرقام ملزوقة: عرض ٩٠: أطوال ١٩٠ / ١٩٥ / ٢٠٠
export function groupSizesByWidth(sizes: { label: string }[]): { width: number; lengths: number[] }[] {
  const groups = new Map<number, Set<number>>();
  for (const s of sizes) {
    const nums = (s.label.match(/\d+/g) || []).map(Number);
    if (nums.length < 2) continue;
    const width = Math.min(nums[0], nums[1]);
    const length = Math.max(nums[0], nums[1]);
    if (!groups.has(width)) groups.set(width, new Set());
    groups.get(width)!.add(length);
  }
  return [...groups.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([width, lengths]) => ({ width, lengths: [...lengths].sort((a, b) => a - b) }));
}

export const faqs = [
  {
    question: "إزاي أختار المقاس؟",
    answer: "افتح صفحة المنتج واختار من المقاسات والارتفاعات المعروضة. السعر بيتغير حسب الاختيار.",
  },
  {
    question: "بتوصّلوا لمحافظتي؟",
    answer: "بنوصّل لكل محافظات مصر السبعة وعشرين، والتوصيل من ٢٤ لـ٧٢ ساعة من تأكيد الطلب.",
  },
  {
    question: "الشحن بكام؟",
    answer: "القاهرة والجيزة ٥٠٠ جنيه، ومجاني للطلبات من ٢٠,٠٠٠ جنيه أو أكتر. باقي المحافظات ٣٠٠ جنيه لكل مرتبة، و٣٠٠ جنيه للطلب اللي كله إكسسوارات.",
  },
  {
    question: "أدفع إزاي؟",
    answer: "الدفع عند الاستلام كاش. مفيش دفع أونلاين على الموقع، والطلب بيتأكد على واتساب الأول.",
  },
  {
    question: "فيه ضمان؟",
    answer: "كل المراتب عليها ضمان ١٠ سنين.",
  },
  {
    question: "إزاي أطلب؟",
    answer: "اختار المنتج والمقاس وضيفه للسلة وكمّل الطلب — هيتفتح واتساب بتفاصيل طلبك جاهزة، وأكّد من هناك.",
  },
  {
    question: "أقدر أقارن بين الموديلات؟",
    answer: "أيوه، من صفحة المتجر فعّل وضع المقارنة واختار لحد ٣ موديلات جنب بعض.",
  },
  {
    question: "عايز أعرف تفاصيل أكتر عن منتج؟",
    answer: "تواصل معنا عبر واتساب للاستفسار عن مواصفات المنتج والضمان والتوصيل قبل الطلب.",
  },
];

// A shared display selection keeps cards and comparison on the same real variant.
export function getDefaultVariant(product: Product): VariantPrice | undefined {
 return product.variantPrices.find(v => v.sizeId === product.sizes[0]?.id && v.heightId === product.heights[0]?.id) ?? product.variantPrices[0];
}
