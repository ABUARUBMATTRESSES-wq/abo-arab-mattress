import { Product, SpringType } from "./types";

// ============================================================
// دروم (من مصنع سليب هاي) — قائمة أسعار 1-4-2026.
// 6 موديلات سوست منفصلة (بوكيت) + 2 سوست متصلة ألماني + 1 طبي 20 سم.
// السوست المتصلة الأمريكي مش على الموقع بقرار صاحب المتجر.
// الأسعار شاملة ضريبة القيمة المضافة، ونفس السعر للعرض الواحد في الأطوال 190 و195 و200.
// الصور: صور سليب هاي نفسها وعليها لوجو دروم في نفس المكان في كل الصور.
// ============================================================

const WIDTHS = [90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200];
const LENGTHS = [190, 195, 200];
const SIZES = WIDTHS.flatMap((w) => LENGTHS.map((l) => ({ id: `${w}x${l}`, label: `${w} × ${l}`, widthCm: w, lengthCm: l })));

export type DromModel = {
  slug: string;
  name: string;
  heightCm: number;
  group: "pocket" | "connected" | "medical";
  springType: SpringType;
  images: string[];
  prices: Record<string, number>;
  layers: boolean;
};

export const dromModels: DromModel[] = [
  {
    slug: "drom-pocket-35",
    name: "مرتبة دروم سوست منفصلة ارتفاع 35",
    heightCm: 35,
    group: "pocket",
    springType: "مراتب منفصلة(بوكيت)",
    images: ["/img/products/drom/pocket-1.webp", "/img/products/drom/pocket-2.webp", "/img/products/drom/pocket-3.webp", "/img/products/drom/pocket-4.webp", "/img/products/drom/pocket-5.webp", "/img/products/drom/pocket-6.webp", "/img/products/drom/pocket-7.webp", "/img/products/drom/pocket-8.webp"],
    prices: {
      "90": 8655, "100": 9625, "110": 10590, "120": 11540, "130": 12495, "140": 13470,
      "150": 14425, "160": 15390, "170": 16350, "180": 17320, "190": 18280, "200": 19235,
    },
    layers: true,
  },
  {
    slug: "drom-pocket-31",
    name: "مرتبة دروم سوست منفصلة ارتفاع 31",
    heightCm: 31,
    group: "pocket",
    springType: "مراتب منفصلة(بوكيت)",
    images: ["/img/products/drom/pocket-1.webp", "/img/products/drom/pocket-2.webp", "/img/products/drom/pocket-3.webp", "/img/products/drom/pocket-4.webp", "/img/products/drom/pocket-5.webp", "/img/products/drom/pocket-6.webp", "/img/products/drom/pocket-7.webp", "/img/products/drom/pocket-8.webp"],
    prices: {
      "90": 7590, "100": 8445, "110": 9280, "120": 10130, "130": 10965, "140": 11805,
      "150": 12660, "160": 13495, "170": 14345, "180": 15175, "190": 16020, "200": 16865,
    },
    layers: true,
  },
  {
    slug: "drom-pocket-29",
    name: "مرتبة دروم سوست منفصلة ارتفاع 29",
    heightCm: 29,
    group: "pocket",
    springType: "مراتب منفصلة(بوكيت)",
    images: ["/img/products/drom/pocket-1.webp", "/img/products/drom/pocket-2.webp", "/img/products/drom/pocket-3.webp", "/img/products/drom/pocket-4.webp", "/img/products/drom/pocket-5.webp", "/img/products/drom/pocket-6.webp", "/img/products/drom/pocket-7.webp", "/img/products/drom/pocket-8.webp"],
    prices: {
      "90": 7055, "100": 7845, "110": 8630, "120": 9415, "130": 10195, "140": 10980,
      "150": 11770, "160": 12555, "170": 13330, "180": 14120, "190": 14895, "200": 15675,
    },
    layers: true,
  },
  {
    slug: "drom-pocket-27",
    name: "مرتبة دروم سوست منفصلة ارتفاع 27",
    heightCm: 27,
    group: "pocket",
    springType: "مراتب منفصلة(بوكيت)",
    images: ["/img/products/drom/pocket-1.webp", "/img/products/drom/pocket-2.webp", "/img/products/drom/pocket-3.webp", "/img/products/drom/pocket-4.webp", "/img/products/drom/pocket-5.webp", "/img/products/drom/pocket-6.webp", "/img/products/drom/pocket-7.webp", "/img/products/drom/pocket-8.webp"],
    prices: {
      "90": 6390, "100": 7105, "110": 7825, "120": 8520, "130": 9225, "140": 9940,
      "150": 10655, "160": 11365, "170": 12080, "180": 12775, "190": 13490, "200": 14200,
    },
    layers: true,
  },
  {
    slug: "drom-pocket-25",
    name: "مرتبة دروم سوست منفصلة ارتفاع 25",
    heightCm: 25,
    group: "pocket",
    springType: "مراتب منفصلة(بوكيت)",
    images: ["/img/products/drom/pocket-1.webp", "/img/products/drom/pocket-2.webp", "/img/products/drom/pocket-3.webp", "/img/products/drom/pocket-4.webp", "/img/products/drom/pocket-5.webp", "/img/products/drom/pocket-6.webp", "/img/products/drom/pocket-7.webp", "/img/products/drom/pocket-8.webp"],
    prices: {
      "90": 5725, "100": 6370, "110": 6995, "120": 7635, "130": 8265, "140": 8915,
      "150": 9545, "160": 10180, "170": 10815, "180": 11450, "190": 12085, "200": 12710,
    },
    layers: true,
  },
  {
    slug: "drom-pocket-23",
    name: "مرتبة دروم سوست منفصلة ارتفاع 23",
    heightCm: 23,
    group: "pocket",
    springType: "مراتب منفصلة(بوكيت)",
    images: ["/img/products/drom/pocket-1.webp", "/img/products/drom/pocket-2.webp", "/img/products/drom/pocket-3.webp", "/img/products/drom/pocket-4.webp", "/img/products/drom/pocket-5.webp", "/img/products/drom/pocket-6.webp", "/img/products/drom/pocket-7.webp", "/img/products/drom/pocket-8.webp"],
    prices: {
      "90": 5265, "100": 5865, "110": 6445, "120": 7030, "130": 7610, "140": 8195,
      "150": 8800, "160": 9370, "170": 9955, "180": 10540, "190": 11130, "200": 11710,
    },
    layers: true,
  },
  {
    slug: "drom-german-28",
    name: "مرتبة دروم سوست متصلة ألماني ارتفاع 28",
    heightCm: 28,
    group: "connected",
    springType: "مراتب متصلة ألماني",
    images: ["/img/products/drom/connected-1.webp", "/img/products/drom/connected-2.webp", "/img/products/drom/connected-3.webp", "/img/products/drom/connected-4.webp", "/img/products/drom/connected-5.webp", "/img/products/drom/connected-6.webp", "/img/products/drom/connected-7.webp", "/img/products/drom/connected-8.webp"],
    prices: {
      "90": 5595, "100": 6210, "110": 6835, "120": 7455, "130": 8075, "140": 8695,
      "150": 9315, "160": 9935, "170": 10555, "180": 11180, "190": 11790, "200": 12425,
    },
    layers: true,
  },
  {
    slug: "drom-german-24",
    name: "مرتبة دروم سوست متصلة ألماني ارتفاع 24",
    heightCm: 24,
    group: "connected",
    springType: "مراتب متصلة ألماني",
    images: ["/img/products/drom/connected-1.webp", "/img/products/drom/connected-2.webp", "/img/products/drom/connected-3.webp", "/img/products/drom/connected-4.webp", "/img/products/drom/connected-5.webp", "/img/products/drom/connected-6.webp", "/img/products/drom/connected-7.webp", "/img/products/drom/connected-8.webp"],
    prices: {
      "90": 4440, "100": 4945, "110": 5440, "120": 5920, "130": 6420, "140": 6910,
      "150": 7410, "160": 7895, "170": 8400, "180": 8895, "190": 9370, "200": 9865,
    },
    layers: true,
  },
  {
    slug: "drom-medical-20",
    name: "مرتبة دروم طبي ارتفاع 20",
    heightCm: 20,
    group: "medical",
    springType: "مراتب بدون سوست",
    images: ["/img/products/drom/medical.webp"],
    prices: {
      "90": 5805, "100": 6445, "110": 7085, "120": 7730, "130": 8380, "140": 9020,
      "150": 9665, "160": 10305, "170": 10945, "180": 11600, "190": 12240, "200": 12880,
    },
    layers: false,
  },
];

export function dromProduct(m: DromModel): Product {
  const prices = Object.values(m.prices);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const layersNote = m.layers
    ? " الطبقات الداخلية من الإسفنج بتختلف حسب الارتفاع: كل ما الارتفاع يزيد تزيد طبقات الإسفنج جوه المرتبة."
    : "";
  return {
    id: m.slug,
    slug: m.slug,
    name: m.name,
    category: "mattresses",
    shortDescription: `${m.name}، ${m.springType}، بعروض من 90 إلى 200 سم وأطوال 190 و195 و200 سم.`,
    description: `${m.name}، ${m.springType}.${layersNote} متاحة بعروض من 90 إلى 200 سم وبأطوال 190 و195 و200 سم، بضمان 10 سنوات.`,
    images: m.images,
    springType: m.springType,
    warrantyYears: 10,
    sizes: SIZES,
    heights: [{ id: "h0", label: `${m.heightCm} سم`, cm: m.heightCm, priceModifier: 0 }],
    basePrice: maxPrice,
    discountPercent: 0,
    variantPrices: Object.entries(m.prices).flatMap(([w, price]) =>
      LENGTHS.map((l) => ({ sizeId: `${w}x${l}`, heightId: "h0", price, originalPrice: price }))
    ),
    specs: [
      { label: "الماركة", value: "دروم" },
      { label: "النوع", value: m.springType },
      { label: "الارتفاع", value: `${m.heightCm} سم` },
    ],
    rating: 0,
    reviewsCount: 0,
    stock: 1,
  };
}

export const dromRangeProducts: Product[] = dromModels.map(dromProduct);
