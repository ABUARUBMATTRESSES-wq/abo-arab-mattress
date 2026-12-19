import type { Product } from "./types";

// ============================================================
// حملة آخر السنة: الكريسماس الغربي + رأس السنة + عيد الميلاد القبطي
// الخصومات دي اللي صاحب الموقع أكدها بنفسه، كل فئة بنسبتها،
// ومفيش خصم على أي فئة تانية. السعر الأصلي بيفضل زي ما هو،
// والسعر بعد الخصم بيتحسب منه وقت البناء.
// ============================================================

// الحملة مفتوحة لحد ما يقول وقفها (قراره 8 ديسمبر: «عروض الشتاء» من غير تاريخ نهاية).
// لإيقافها: خلي PROMO_ENABLED = false، وبترجع الأسعار لسعر القائمة في نفس البيلد.
export const PROMO_ENABLED = true;

export type PromoCategoryId =
  | "wonderland-mattresses"
  | "wonderland-fiber-pillows"
  | "memory-microfiber"
  | "forbed-mattresses"
  | "jansen-connected"
  | "jansen-pocket"
  | "englander-connected"
  | "englander-pocket"
  | "taki-mattresses"
  | "englander-foam"
  | "toppers";

export interface PromoCategory {
  id: PromoCategoryId;
  title: string;
  rate: number;
  scope: string;
  shopHref: string;
}

export const promoCategories: PromoCategory[] = [
  {
    id: "wonderland-mattresses",
    title: "مراتب وندر لاند",
    rate: 17,
    scope: "كل موديلات مراتب وندر لاند بكل مقاساتها وارتفاعاتها",
    shopHref: "/shop?category=mattresses&brand=wonderland",
  },
  {
    id: "wonderland-fiber-pillows",
    title: "مخدات وخداديات وندر لاند الفيبر",
    rate: 15,
    scope: "المخدات والخداديات الفيبر من وندر لاند",
    shopHref: "/shop?category=pillows&brand=wonderland",
  },
  {
    id: "memory-microfiber",
    title: "مخدات وخداديات ميموري فوم وميكرو فيبر",
    rate: 5,
    scope: "المخدات والخداديات الميموري فوم والميكرو فيبر من كل الماركات",
    shopHref: "/shop?category=pillows",
  },
  {
    id: "forbed-mattresses",
    title: "مراتب فوربد",
    rate: 15,
    scope: "كل موديلات مراتب فوربد بكل أنواع السوست والرول",
    shopHref: "/shop?category=mattresses&brand=forbed",
  },
  {
    id: "jansen-connected",
    title: "مراتب يانسن سوست متصلة",
    rate: 16,
    scope: "موديلات يانسن بالسوست المتصلة",
    shopHref: "/shop?category=mattresses&brand=janssen",
  },
  {
    id: "jansen-pocket",
    title: "مراتب يانسن سوست منفصلة",
    rate: 15,
    scope: "موديلات يانسن بالسوست المنفصلة (بوكيت)",
    shopHref: "/shop?category=mattresses&brand=janssen",
  },
  {
    id: "englander-connected",
    title: "مراتب انجلندر سوست متصلة",
    rate: 16,
    scope: "موديلات انجلندر بالسوست المتصلة",
    shopHref: "/shop?category=mattresses&brand=englander",
  },
  {
    id: "taki-mattresses",
    title: "مراتب تاكي",
    rate: 15,
    scope: "كل موديلات مراتب تاكي",
    shopHref: "/shop?category=mattresses&brand=taki",
  },
  {
    id: "englander-foam",
    title: "مراتب انجلندر فوم (سيتى)",
    rate: 15,
    scope: "موديلات انجلندر سيتى الفوم",
    shopHref: "/shop?category=mattresses&brand=englander",
  },
  {
    id: "englander-pocket",
    title: "مراتب انجلندر سوست منفصلة",
    rate: 15,
    scope: "موديلات انجلندر بالسوست المنفصلة (بوكيت)",
    shopHref: "/shop?category=mattresses&brand=englander",
  },
  {
    id: "toppers",
    title: "طبقات تطرية",
    rate: 10,
    scope: "كل الطبقات التطرية بكل مقاساتها وارتفاعاتها",
    shopHref: "/shop?category=toppers",
  },
];

export function isPromoActive(): boolean {
  return PROMO_ENABLED;
}

function byId(id: PromoCategoryId): PromoCategory {
  return promoCategories.find((c) => c.id === id)!;
}

type Kind = "mattress" | "pillow" | "cushion" | "topper" | "protector" | "quilt" | "other";

// نوع المنتج من اسمه: الكتالوج بيسمّي كل صنف باسمه (مرتبة / مخدة / خدادية / طبقة تطرية / واقي مرتبة)
function kindOf(product: Product): Kind {
  const n = product.name;
  if (n.includes("واقي") || n.includes("ميلتون") || n.includes("بروتكتور")) return "protector";
  if (n.startsWith("طبقة تطرية")) return "topper";
  if (n.includes("لحاف")) return "quilt";
  if (n.includes("خدادية")) return "cushion";
  if (n.includes("مخدة")) return "pillow";
  if (n.includes("مرتبة")) return "mattress";
  return "other";
}

function brandOf(product: Product): string {
  return product.specs.find((s) => s.label === "الماركة")?.value ?? "";
}

// كل منتج بيرجع لفئة واحدة بس من فئات الخصم، أو undefined لو مفيش نسبة تنطبق عليه.
export function promoCategoryFor(product: Product): PromoCategory | undefined {
  const brand = brandOf(product);
  const kind = kindOf(product);
  const name = product.name;
  const spring = product.springType;

  if (product.category === "toppers") return byId("toppers");
  if (product.category === "mattresses" && brand === "وندر لاند") return byId("wonderland-mattresses");
  if ((kind === "pillow" || kind === "cushion") && brand === "وندر لاند" && name.includes("فايبر") && !name.includes("ميكرو"))
    return byId("wonderland-fiber-pillows");
  if ((kind === "pillow" || kind === "cushion") && (name.includes("ميموري") || name.includes("ميكرو")))
    return byId("memory-microfiber");
  if (product.category === "mattresses" && brand === "فوربد") return byId("forbed-mattresses");
  if (product.category === "mattresses" && brand === "تاكي") return byId("taki-mattresses");
  if (product.category === "mattresses" && brand === "انجلندر" && spring === "فوم") return byId("englander-foam");
  if (brand === "يانسن" && spring === "سوست متصلة") return byId("jansen-connected");
  if (brand === "يانسن" && spring === "سوست منفصلة") return byId("jansen-pocket");
  if (brand === "انجلندر" && spring === "سوست متصلة") return byId("englander-connected");
  if (brand === "انجلندر" && spring === "سوست منفصلة") return byId("englander-pocket");
  return undefined;
}

// التقريب لأقرب 5 جنيه، زي أسعار القائمة نفسها.
export function discountedPrice(listPrice: number, rate: number): number {
  return Math.round((listPrice * (100 - rate)) / 100 / 5) * 5;
}

// بيشتغل من السعر الأصلي دايمًا، فتشغيله أكتر من مرة مش بيضاعف الخصم.
export function applyPromo(product: Product): Product {
  const cat = promoCategoryFor(product);
  if (!cat || !isPromoActive()) return product;
  return {
    ...product,
    discountPercent: cat.rate,
    variantPrices: product.variantPrices.map((v) => ({
      ...v,
      originalPrice: v.originalPrice,
      price: discountedPrice(v.originalPrice, cat.rate),
    })),
  };
}
