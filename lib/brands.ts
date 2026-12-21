import { Product, VariantPrice } from "./types";

// ============================================================
// الماركات المعتمدة في الكتالوج + الشعارات الرسمية من مواقع الماركات
// الشعارات محفوظة محليًا في public/brands (مصدرها المواقع الرسمية)
// ============================================================

export type BrandId = "taki" | "forbed" | "janssen" | "englander" | "wonderland" | "sleephigh" | "drom";

export interface Brand {
  id: BrandId;
  name: string; // الاسم المعروض بالعربي
  logo: string; // مسار محلي داخل public
  note?: string; // سطر توضيحي تحت الشعار
  keywords: string[]; // كلمات تمييز الماركة داخل اسم المنتج
}

export const brands: Brand[] = [
  {
    id: "taki",
    name: "تاكي",
    logo: "/brands/3-taki.webp",
    keywords: ["تاكي"],
  },
  {
    id: "forbed",
    name: "فوربد",
    logo: "/brands/1-1-forbed.webp",
    keywords: ["فوربد"],
  },
  {
    id: "janssen",
    name: "يانسن",
    logo: "/brands/2-janssen.webp",
    keywords: ["يانسن"],
  },
  {
    id: "englander",
    name: "انجلندر",
    logo: "/brands/4-englander.webp",
    keywords: ["انجلندر"],
  },
  {
    id: "wonderland",
    name: "وندر لاند",
    logo: "/brands/5-wonderland.webp",
    keywords: ["وندر لاند", "وندرلاند"],
  },
  {
    id: "sleephigh",
    name: "سليب هاي",
    logo: "/brands/6-sleep-high.svg",
    keywords: ["سليب هاي", "سليبهاي"],
  },
  {
    id: "drom",
    name: "دروم",
    logo: "/brands/7-drom.webp",
    keywords: ["دروم"],
    note: "دروم من منتجات سليب هاي",
  },
];

export function getBrandById(id: BrandId): Brand {
  return brands.find((b) => b.id === id) as Brand;
}

export function getProductBrandId(productName: string): BrandId | null {
  for (const b of brands) {
    if (b.keywords.some((k) => productName.includes(k))) return b.id;
  }
  return null;
}

export function getProductBrand(productName: string): Brand | null {
  const id = getProductBrandId(productName);
  return id ? getBrandById(id) : null;
}

// ============================================================
// بدائل مشابهة بسعر أقل (للمقاس والارتفاع المختارين حاليًا):
// - نفس القسم
// - نفس المقاس والارتفاع المختارين متوفر في البديل وبسعر أقل فعليًا
// - للمراتب: نوع السوست لازم يكون موثقًا ومتطابقًا في المنتجين،
//   غير كده البديل يُستبعد (لا نفترض تطابق البنية مع غياب البيانات)
// - الاختلافات المعروفة تُعرض صراحة ولا توجد ادعاءات جودة
// ============================================================

export interface CheaperAlternative {
  product: Product;
  variant: VariantPrice; // اختيار البديل بنفس المقاس والارتفاع المختارين
  currentPrice: number; // سعر المنتج الحالي لنفس الاختيار
  sizeLabel: string;
  heightLabel: string;
  differences: string[]; // اختلافات معلنة صراحة
  // بديل وندر لاند بنفس الارتفاع ونفس نوع السوست: بيتعرض الأول في القائمة
  isWonderlandMatch: boolean;
}

// بصمة الحشو من نص الكتالوج المنشور: هل المنتج فيه طبقة ميموري فوم؟
// المقارنة بتحصل على البصمة نفسها، فمنتج فيه ميموري مش هيقترح منتج من غيره.
export function hasMemoryFoam(p: Product): boolean {
  const text = [
    p.name,
    p.shortDescription,
    p.readableDescription?.intro ?? "",
    ...(p.readableDescription?.points ?? []),
    ...p.specs.map((s) => s.label + " " + s.value),
  ].join(" ");
  return /ميموري/.test(text);
}

// نفس فكرة بصمة الحشو: هل المنتج فيه لاتكس؟ (المقارنة بتحصل على نفس البصمة)
function hasLatex(p: Product): boolean {
  const text = [
    p.name,
    p.shortDescription,
    p.readableDescription?.intro ?? "",
    ...(p.readableDescription?.points ?? []),
    ...p.specs.map((s) => s.label + " " + s.value),
  ].join(" ");
  return /لاتكس/.test(text);
}

// «الخطوة اللي بعدها»: أقرب موديل أعلى سعرًا من نفس الماركة وبنفس البناء والمقاس والارتفاع.
// الفرق المعروض هو فرق السعر الموجود في الكتالوج نفسه — مفيش أي رقم سعر بيتحسب أو بيتغيّر هنا.
export interface UpgradeStep {
  product: Product;
  price: number;
  priceDiff: number;
  warrantyDiff: number;
  sizeLabel: string;
  heightLabel: string;
}

export function findUpgradeStep(
  current: Product,
  all: Product[],
  sizeId: string,
  heightId: string
): UpgradeStep | null {
  if (current.category !== "mattresses") return null;
  const currentBrand = getProductBrandId(current.name);
  const currentVariant = current.variantPrices.find((v) => v.sizeId === sizeId && v.heightId === heightId);
  if (!currentBrand || !currentVariant || currentVariant.price <= 0) return null;

  // الأولوية لموديل من نفس الماركة؛ لو مفيش، نقبل نفس البناء من ماركة تانية
  const search = (sameBrandOnly: boolean): UpgradeStep | null => {
    let best: UpgradeStep | null = null;
    for (const candidate of all) {
      if (candidate.id === current.id) continue;
      if (candidate.category !== "mattresses") continue;
      if (sameBrandOnly && getProductBrandId(candidate.name) !== currentBrand) continue;
      if (!current.springType || !candidate.springType || current.springType !== candidate.springType) continue;
      if (hasMemoryFoam(current) !== hasMemoryFoam(candidate)) continue;

      const cv = candidate.variantPrices.find((v) => v.sizeId === sizeId && v.heightId === heightId);
      if (!cv || cv.price <= currentVariant.price) continue;

      const diff = cv.price - currentVariant.price;
      if (best && best.priceDiff <= diff) continue;
      best = {
        product: candidate,
        price: cv.price,
        priceDiff: diff,
        warrantyDiff: (candidate.warrantyYears ?? 0) - (current.warrantyYears ?? 0),
        sizeLabel: candidate.sizes.find((s) => s.id === sizeId)?.label ?? sizeId,
        heightLabel: candidate.heights.find((h) => h.id === heightId)?.label ?? heightId,
      };
    }
    return best;
  };
  return search(true) ?? search(false);
}

export function findCheaperAlternatives(
  current: Product,
  all: Product[],
  sizeId: string,
  heightId: string,
  max = 3
): CheaperAlternative[] {
  const currentBrand = getProductBrandId(current.name);
  const currentVariant = current.variantPrices.find((v) => v.sizeId === sizeId && v.heightId === heightId);
  if (!currentVariant) return [];

  const results: CheaperAlternative[] = [];

  for (const candidate of all) {
    if (candidate.id === current.id) continue;
    if (candidate.category !== current.category) continue;

    if (current.category === "mattresses") {
      // للمراتب: التشابه في البنية (نوع السوست) لازم يكون موثقًا ومتطابقًا
      if (!current.springType || !candidate.springType) continue;
      if (current.springType !== candidate.springType) continue;
      const cc = getConstructionClass(current);
      const candCC = getConstructionClass(candidate);
      if (cc && candCC && cc !== candCC) continue;
      // الحشو كمان: ميموري فوم مع ميموري، ومن غيرها مع من غيرها
      if (hasMemoryFoam(current) !== hasMemoryFoam(candidate)) continue;
    }

    const cv = candidate.variantPrices.find((v) => v.sizeId === sizeId && v.heightId === heightId);
    if (!cv || cv.price <= 0 || cv.price >= currentVariant.price) continue;

    const sizeLabel = candidate.sizes.find((s) => s.id === sizeId)?.label ?? sizeId;
    const heightLabel = candidate.heights.find((h) => h.id === heightId)?.label ?? heightId;
    const differences: string[] = [];

    const candidateBrand = getProductBrandId(candidate.name);
    const isWonderlandMatch =
      candidateBrand === "wonderland" && !!candidate.springType && candidate.springType === current.springType;
    if (candidateBrand !== currentBrand) {
      const cName = candidateBrand ? getBrandById(candidateBrand).name : "ماركة أخرى";
      const pName = currentBrand ? getBrandById(currentBrand).name : "ماركة أخرى";
      differences.push(`الماركة مختلفة: ${cName} بدل ${pName}`);
    }
    if (current.springType !== candidate.springType) {
      if (!current.springType && candidate.springType) {
        differences.push(`نوع السوست في المنتج الحالي غير موثق، البديل: ${candidate.springType}`);
      } else if (current.springType && !candidate.springType) {
        differences.push("نوع السوست في البديل غير موثق في الكتالوج");
      } else {
        differences.push(`نوع السوست مختلف: ${candidate.springType} بدل ${current.springType}`);
      }
    }
    if (current.firmness !== candidate.firmness) {
      if (current.firmness && candidate.firmness) {
        differences.push(`درجة الصلابة مختلفة: ${candidate.firmness} بدل ${current.firmness}`);
      } else if (candidate.firmness) {
        differences.push(`درجة صلابة البديل: ${candidate.firmness} (غير موثقة في المنتج الحالي)`);
      } else if (current.firmness) {
        differences.push("درجة الصلابة غير موثقة في البديل");
      }
    }
    if (current.warrantyYears !== candidate.warrantyYears) {
      differences.push(`الضمان مختلف: ${candidate.warrantyYears} سنة بدل ${current.warrantyYears} سنة`);
    }

    results.push({
      product: candidate,
      variant: cv,
      currentPrice: currentVariant.price,
      sizeLabel,
      heightLabel,
      differences,
      isWonderlandMatch,
    });
  }

  // ترتيب صاحب الموقع: بديل وندر لاند المطابق للمواصفات الأول، وبعده الباقي زي ما هو (الأرخص أولًا)
  return results
    .sort((a, b) => {
      if (a.isWonderlandMatch !== b.isWonderlandMatch) return a.isWonderlandMatch ? -1 : 1;
      return a.variant.price - b.variant.price;
    })
    .slice(0, max);
}


// عائلة نوع السوست بعائلات الكتالوج نفسه (نفس تقسيم lib/taxonomy):
// «سوست منفصلة» و«مراتب منفصلة(بوكيت)» عيلة واحدة، وكل أنواع المتصلة عيلة واحدة.
// المقارنة بتتم على العيلة مش على نص الاسم، وإلا نفس النوع بنصين مختلفين كان بيتحسب مختلف.
export function springFamily(p: Product): string | null {
  const s = p.springType ?? "";
  if (s === "سوست متصلة" || s === "مراتب متصلة ألماني" || s === "مراتب متصلة (أمريكي)") return "connected";
  if (s === "سوست منفصلة" || s === "مراتب منفصلة(بوكيت)") return "pocket";
  // كل المراتب الطبي من غير سوست عيلة واحدة (بدون سوست / فوم / إسفنج مضغوط / رول)
  if (s === "مراتب بدون سوست" || s === "فوم" || s === "إسفنج مضغوط" || s === "مراتب رول") return "no-springs";
  return s || null;
}

// بديل من نفس الفئة: وندر لاند، نفس نوع السوست والحشو، نفس المقاس، أقرب ارتفاع متاح، وبسعر أقل.
// مفيش حد لفرق الارتفاع (قرار العميل): بنقبل أقرب ارتفاع موجود ونكتبه على الكارت.
// لو مفيش بديل يستوفي الشروط → مفيش بديل خالص (مفيش أرخص من فئة تانية ولا أغلى).
export interface ClassAlternative {
  product: Product;
  variant: VariantPrice;
  currentPrice: number;
  sizeLabel: string;
  heightLabel: string;
  heightDiffCm: number;
}

// بدائل ثابتة حددها العميل بنفسه (٢١ ديسمبر ٢٠٢٦): بتتعرض زي ما هي ومش بتتغير بفلتر الارتفاع أو السعر.
// المفتاح: id المنتج الحالي، والقيمة: id/slug بديل وندر لاند.
// أقل توفير يستاهل إنه يتعرض: أي بديل يوفّر أقل من ١٠٠ ج.م مش بيتعرض (قرار العميل ٢١ ديسمبر)
export const MIN_SAVING_EGP = 100;

export const FIXED_ALTERNATIVES: Record<string, string[]> = {
  pedic: ["comfy"],
  retro: ["rivera"],
  "mario-15": ["new-marriott-soft"],
  "memory-top-mattress": ["imperial"],
  "romeo-juliet": ["comfy"],
};

// يبني بديل ثابت لنفس المقاس بأقرب ارتفاع متاح (من غير أي فلتر تاني)
function fixedAlternatives(
  current: Product,
  all: Product[],
  sizeId: string,
  currentVariant: VariantPrice,
  currentCm: number,
  slugs: string[]
): ClassAlternative[] {
  const out: ClassAlternative[] = [];
  for (const slug of slugs) {
    const cand = all.find((c) => c.id === slug || c.slug === slug);
    if (!cand) continue;
    const options = cand.variantPrices.filter((v) => v.sizeId === sizeId && v.price > 0 && currentVariant.price - v.price >= MIN_SAVING_EGP);
    if (!options.length) continue;
    let best = options[0];
    let bestDiff = Number.POSITIVE_INFINITY;
    for (const v of options) {
      const cm = cand.heights.find((h) => h.id === v.heightId)?.cm ?? 0;
      const diff = cm > 0 && currentCm > 0 ? Math.abs(cm - currentCm) : 0;
      if (diff < bestDiff) { bestDiff = diff; best = v; }
    }
    const h = cand.heights.find((x) => x.id === best.heightId);
    out.push({
      product: cand,
      variant: best,
      currentPrice: currentVariant.price,
      sizeLabel: cand.sizes.find((sz) => sz.id === sizeId)?.label ?? sizeId,
      heightLabel: h?.label ?? best.heightId,
      heightDiffCm: Number.isFinite(bestDiff) ? bestDiff : 0,
    });
  }
  return out;
}

export function findWonderlandSameClass(
  current: Product,
  all: Product[],
  sizeId: string,
  heightId: string,
  max = 3,
  allowAnyBrand = false
): ClassAlternative[] {
  const currentVariant = current.variantPrices.find((v) => v.sizeId === sizeId && v.heightId === heightId);
  if (!currentVariant) return [];
  const cc = getConstructionClass(current);
  const currentCm = current.heights.find((h) => h.id === heightId)?.cm ?? 0;
  // بدائل العميل الثابتة بتتقدّم على أي فلتر
  const fixedSlugs = FIXED_ALTERNATIVES[current.id];
  if (fixedSlugs) return fixedAlternatives(current, all, sizeId, currentVariant, currentCm, fixedSlugs).slice(0, max);
  const rows: ClassAlternative[] = [];

  for (const cand of all) {
    if (cand.id === current.id || cand.category !== current.category) continue;
    if (!allowAnyBrand && getProductBrandId(cand.name) !== "wonderland") continue;
    if (cc && getConstructionClass(cand) !== cc) continue;
    if (!current.springType || springFamily(cand) !== springFamily(current)) continue;
    if (hasMemoryFoam(current) !== hasMemoryFoam(cand)) continue;
    if (hasLatex(current) !== hasLatex(cand)) continue;
    for (const v of cand.variantPrices) {
      if (v.sizeId !== sizeId || v.price <= 0 || currentVariant.price - v.price < MIN_SAVING_EGP) continue;
      const h = cand.heights.find((x) => x.id === v.heightId);
      // فرق الارتفاع بيتحسب بس لو ارتفاع الطرفين معروف؛ الارتفاع «قياسي» مالوش رقم فمش بنخترع فرق
      const candCm = h?.cm ?? 0;
      const diff = candCm > 0 && currentCm > 0 ? Math.abs(candCm - currentCm) : 0;
      rows.push({
        product: cand,
        variant: v,
        currentPrice: currentVariant.price,
        sizeLabel: cand.sizes.find((sz) => sz.id === sizeId)?.label ?? sizeId,
        heightLabel: h?.label ?? v.heightId,
        heightDiffCm: diff,
      });
    }
  }

  // أفضل اختيار لكل موديل: الأقرب في الارتفاع وبعده الأرخص
  const best = new Map<string, ClassAlternative>();
  for (const r of rows) {
    const cur = best.get(r.product.id);
    if (!cur || r.heightDiffCm < cur.heightDiffCm || (r.heightDiffCm === cur.heightDiffCm && r.variant.price < cur.variant.price)) {
      best.set(r.product.id, r);
    }
  }
  return [...best.values()]
    .sort((a, b) => a.heightDiffCm - b.heightDiffCm || a.variant.price - b.variant.price)
    .slice(0, max);
}

// تصنيف المرتبة حسب التصنيع: يُشتق فقط من نوع السوست الموثق في الكتالوج وما يذكره اسم المنتج صراحة (ميموري فوم / طبي).
// المنتجات غير الموثقة التصنيع لا تُصنَّف (null) بدلاً من التخمين.
export type ConstructionClass = "connected" | "pocket" | "medical-no-springs";

export const constructionClassLabels: Record<ConstructionClass, string> = {
  connected: "سوست متصلة",
  pocket: "سوست منفصلة",
  "medical-no-springs": "بدون سوست",
};

// موديلات أكد المالك (23 نوفمبر 2026) إنها طبية بدون سوست؛ الاسم مبيقولش "طبي" فمحتاجة تحديد صريح.
// تصنيفات أكّدها العميل بنفسه (٢١ ديسمبر): سيتي وريبوند إسفنج مضغوط بدون سوست = طبي بدون سوست.
const ownerConfirmedMedicalNoSpring = ["comfy", "new-marriott-15-cm", "new-marriott-soft", "city-15", "rebound-mattress", "neo-deluxe-15"];

export function getConstructionClass(p: Product): ConstructionClass | null {
  if (p.category !== "mattresses") return null;
  if (ownerConfirmedMedicalNoSpring.includes(p.id)) return "medical-no-springs";
  const medical = p.name.includes("طبي");
  const existingMedicalNoSprings = /بدون سوست/.test(p.name) && p.specs.some((x) => x.label === "النوع" && /طبي/.test(x.value));
  const s = p.springType;
  if (s === "سوست متصلة" || s === "مراتب متصلة (أمريكي)" || s === "مراتب متصلة ألماني") return "connected";
  if (s === "سوست منفصلة" || s === "مراتب منفصلة(بوكيت)") return "pocket";
  if (existingMedicalNoSprings) return "medical-no-springs";
  if ((s === "مراتب بدون سوست" || s === "فوم" || s === "مراتب رول") && medical) return "medical-no-springs";
  // استرجاع من نص الكتالوج نفسه: عبارات صريحة عن التصنيع في الاسم/الوصف/المواصفات (بدون استنتاج).
  const text = p.name + " " + p.shortDescription + " " + p.specs.map((x) => x.label + " " + x.value).join(" ");
  if (/سوست منفصل[ةه]|بوكيت|بوكت/.test(text)) return "pocket";
  if (/سوست متصل[ةه]/.test(text)) return "connected";
  return null;
}

export const constructionClassesList: ConstructionClass[] = ["connected", "pocket", "medical-no-springs"];
