"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { Scale } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import CompareBar from "@/components/CompareBar";
import CompareTable from "@/components/CompareTable";
import ShopFilters, { defaultFilters, FilterState } from "@/components/ShopFilters";
import { products, getDefaultVariant } from "@/lib/products";
import { buildWhatsappLink } from "@/lib/config";
import { arabicDigits } from "@/lib/catalog-helpers";
import { sizeFromQuery } from "@/lib/search";
import { getProductBrandId, BrandId, getConstructionClass, ConstructionClass } from "@/lib/brands";
import { sectionOf, type SectionSlug } from "@/lib/taxonomy";

const PAGE_SIZE = 24;

// اختيار المقارنة بيفضل محفوظ لحد ما العميل يمسحه بنفسه
const COMPARE_STORAGE_KEY = "abo_arab_compare_v1";

export default function ShopPageClient({ initialPage = 1 }: { initialPage?: number }) {
  // لما يكون فيه رقم صفحة: عرض صفحة واحدة بس بلينكات تنقّل حقيقية (تشتغل من غير جافاسكريبت)
  const paginated = initialPage > 1;
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [compareMode, setCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [sortOrder, setSortOrder] = useState<"default" | "asc" | "desc">("default");

  const [hydrated, setHydrated] = useState(false);

  // قراءة الفلاتر من الرابط بعد التحميل (بدل useSearchParams) عشان أول كروت المتجر تتولّد مع الصفحة نفسها وتظهر فورًا.
  // بحث برقم = مقاس مرتبة: نودّي على صفحة المقاس مباشرة
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    const size = q ? sizeFromQuery(q) : null;
    if (size) window.location.replace(`/size/${size}`);
  }, []);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const category = searchParams.get("category");
    const brand = searchParams.get("brand");
    const q = searchParams.get("q");
    const compareParam = searchParams.get("compare");
    const idsParam = searchParams.get("ids");

    if (category) {
      setFilters((prev) => ({ ...prev, category: category as FilterState["category"] }));
    }
    if (brand) {
      setFilters((prev) => ({ ...prev, brand: brand as BrandId }));
    }
    const section = searchParams.get("section");
    if (section) {
      setFilters((prev) => ({ ...prev, section: section as SectionSlug }));
    }
    const construction = searchParams.get("construction");
    if (construction) {
      setFilters((prev) => ({ ...prev, construction: construction as ConstructionClass }));
    }
    // حالة التصفح محفوظة في الرابط، فالرجوع من صفحة المنتج يرجّع نفس الفلاتر. القيم تتحقق من وجودها في المنتجات.
    const spring = searchParams.get("spring");
    if (spring && products.some((p) => p.springType === spring)) {
      setFilters((prev) => ({ ...prev, springType: spring as FilterState["springType"] }));
    }
    const firm = searchParams.get("firmness");
    if (firm && products.some((p) => p.firmness === firm)) {
      setFilters((prev) => ({ ...prev, firmness: firm as FilterState["firmness"] }));
    }
    // الارتفاع والمقاس في الرابط بأكواد موحّدة: h<سنتيمتر> و <عرض>x<طول>.
    const height = searchParams.get("height");
    if (height && /^h\d+$/.test(height)) {
      setFilters((prev) => ({ ...prev, heightId: height }));
    }
    const size = searchParams.get("size");
    if (size && /^\d+x\d+$/.test(size)) {
      setFilters((prev) => ({ ...prev, sizeId: size }));
    }
    // السعر في الرابط كمان (min/max) عشان كروت «ابدأ من احتياجك» تقدر تودّي على نطاق سعري
    const minParam = searchParams.get("min");
    const maxParam = searchParams.get("max");
    if (minParam || maxParam) {
      setFilters((prev) => ({ ...prev, priceMin: minParam ?? "", priceMax: maxParam ?? "" }));
    }
    const sort = searchParams.get("sort");
    if (sort === "asc" || sort === "desc") setSortOrder(sort);
    if (compareParam === "1") setCompareMode(true);
    if (idsParam) {
      setCompareIds(idsParam.split(",").filter(Boolean).slice(0, 3));
    } else {
      try {
        const saved = JSON.parse(window.localStorage.getItem(COMPARE_STORAGE_KEY) ?? "[]");
        if (Array.isArray(saved)) setCompareIds(saved.filter((id): id is string => typeof id === "string").slice(0, 3));
      } catch {
        // قيمة قديمة/تالفة: نبدأ من غير مقارنة
      }
    }
    if (q) setSearchTerm(q);
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // حفظ اختيار المقارنة عشان يفضل بعد التنقل بين الصفحات
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareIds));
    } catch {
      // التخزين مقفول في المتصفح: المقارنة بتفضل شغالة في الصفحة الحالية بس
    }
  }, [compareIds, hydrated]);

  // كتابة الفلاتر والترتيب في الرابط (بدون إضافة خطوة في سجل المتصفح)
  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams(window.location.search);
    const setOrDelete = (key: string, value: string, empty: string) => {
      if (value && value !== empty) params.set(key, value);
      else params.delete(key);
    };
    setOrDelete("category", filters.category, "all");
    setOrDelete("brand", filters.brand, "all");
    setOrDelete("section", filters.section, "all");
    setOrDelete("construction", filters.construction, "all");
    setOrDelete("spring", filters.springType, "all");
    setOrDelete("firmness", filters.firmness, "all");
    setOrDelete("height", filters.heightId, "all");
    setOrDelete("size", filters.sizeId, "all");
    setOrDelete("min", filters.priceMin.trim(), "");
    setOrDelete("max", filters.priceMax.trim(), "");
    setOrDelete("sort", sortOrder, "default");
    if (compareIds.length > 0) params.set("ids", compareIds.join(","));
    else params.delete("ids");
    const qs = params.toString();
    const next = window.location.pathname + (qs ? "?" + qs : "") + window.location.hash;
    if (next !== window.location.pathname + window.location.search + window.location.hash) {
      window.history.replaceState(window.history.state, "", next);
    }
  }, [filters, sortOrder, compareIds, hydrated]);

  // لينك «قارن الآن» بيجي بـ#compare-table — ننزل للجدول بعد ما يترسم فعلًا (مش بعد مدة ثابتة)
  useEffect(() => {
    let cancelled = false;
    let tries = 0;
    const go = () => {
      if (cancelled) return;
      if (window.location.hash !== "#compare-table") return;
      const el = document.getElementById("compare-table");
      const ready = el && el.querySelector("tbody tr");
      if (ready) {
        el.scrollIntoView({ block: "start" });
        return;
      }
      if (tries++ < 180) requestAnimationFrame(go);
    };
    go();
    const onHash = () => { tries = 0; go(); };
    window.addEventListener("hashchange", onHash);
    return () => { cancelled = true; window.removeEventListener("hashchange", onHash); };
  }, []);

  // الارتفاع والمقاس بيتقارنوا بالسنتيمتر نفسه مش بكود المنتج، عشان الفلتر يشتغل مع كل الماركات.
  const wantedHeightCm = filters.heightId === "all" ? null : Number(filters.heightId.replace("h", ""));
  const wantedSize = filters.sizeId === "all" ? null : filters.sizeId;

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (filters.category !== "all" && p.category !== filters.category) return false;
      if (filters.brand !== "all" && getProductBrandId(p.name) !== filters.brand) return false;
      if (filters.springType !== "all" && p.springType !== filters.springType) return false;
      if (filters.section !== "all" && sectionOf(p) !== filters.section) return false;
      if (filters.construction !== "all" && getConstructionClass(p) !== filters.construction) return false;
      if (filters.firmness !== "all" && p.firmness !== filters.firmness) return false;
      if (filters.priceMin.trim() || filters.priceMax.trim()) {
        const shown = getDefaultVariant(p)?.price;
        if (typeof shown !== "number") return false;
        const min = Number(filters.priceMin);
        const max = Number(filters.priceMax);
        if (filters.priceMin.trim() && Number.isFinite(min) && shown < min) return false;
        if (filters.priceMax.trim() && Number.isFinite(max) && shown > max) return false;
      }
      if (!p.variantPrices.some((v) => {
        if (wantedHeightCm !== null) {
          const cm = p.heights.find((h) => h.id === v.heightId)?.cm;
          if (cm !== wantedHeightCm) return false;
        }
        if (wantedSize !== null) {
          const sz = p.sizes.find((x) => x.id === v.sizeId);
          if (!sz || `${sz.widthCm}x${sz.lengthCm}` !== wantedSize) return false;
        }
        return true;
      })) return false;
      if (searchTerm.trim()) {
        const normalizeArabic = (s: string) =>
          s.replace(/[\u0623\u0625\u0622\u0627]/g, "\u0627").replace(/\u0629/g, "\u0647").replace(/\u0649/g, "\u064A").replace(/[\u064B-\u0652\u0670]/g, "").toLowerCase();
        const term = normalizeArabic(searchTerm.trim());
        const haystack = normalizeArabic([p.name, p.shortDescription, p.springType, ...p.specs.map((s) => s.value)].join(" "));
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [filters, searchTerm, wantedHeightCm, wantedSize]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filters, searchTerm, sortOrder]);

  const sortedProducts = useMemo(() => {
    if (sortOrder === "default") return filteredProducts;
    const priceOf = (p: (typeof products)[number]) => getDefaultVariant(p)?.price ?? Infinity;
    const dir = sortOrder === "asc" ? 1 : -1;
    return [...filteredProducts].sort((a, b) => {
      const pa = priceOf(a);
      const pb = priceOf(b);
      if (pa === pb) return 0;
      if (pa === Infinity) return 1;
      if (pb === Infinity) return -1;
      return (pa - pb) * dir;
    });
  }, [filteredProducts, sortOrder]);

  const visibleProducts = paginated
    ? sortedProducts.slice((initialPage - 1) * PAGE_SIZE, initialPage * PAGE_SIZE)
    : sortedProducts.slice(0, visibleCount);
  const remaining = paginated
    ? Math.max(0, sortedProducts.length - initialPage * PAGE_SIZE)
    : filteredProducts.length - visibleProducts.length;

  const [compareLimitHit, setCompareLimitHit] = useState(false);

  const toggleCompare = (id: string) => {
    if (!compareIds.includes(id) && compareIds.length >= 3) {
      setCompareLimitHit(true);
      return;
    }
    setCompareLimitHit(false);
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((p) => p !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const compareProducts = products.filter((p) => compareIds.includes(p.id));

  const compareButton = (
    <button
      onClick={() => setCompareMode((v) => !v)}
      className={`flex h-full items-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
        compareMode ? "border-gold bg-gold-gradient text-navy" : "border-navy/15 text-navy"
      }`}
    >
      <Scale size={18} /> وضع المقارنة
    </button>
  );

  return (
    <>
      <Header />
      <main className="container-app py-8 sm:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-navy/10 pb-5">
          <div>
            <p className="section-kicker">كل المنتجات</p>
            <h1 className="section-title mt-2">المتجر</h1>
            <p className="mt-1 text-[13px] font-bold text-navy/55">{filteredProducts.length} منتج</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-[13px] font-bold text-navy/70">
            <span>ترتيب</span>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "default" | "asc" | "desc")}
              className="rounded-full border border-navy/15 bg-white px-4 py-2.5 text-[13px] font-bold text-navy"
            >
              <option value="default">الترتيب الافتراضي</option>
              <option value="asc">السعر: الأرخص أولاً</option>
              <option value="desc">السعر: الأغلى أولاً</option>
            </select>
          </label>
          <div className="hidden lg:block">{compareButton}</div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[250px_1fr] lg:gap-8">
          <ShopFilters filters={filters} onChange={setFilters} resultCount={filteredProducts.length} mobileExtra={compareButton} />

          <div>
            {compareMode && (
              <p className="mb-4 rounded-xl bg-navy/[0.05] px-4 py-3 text-sm font-bold leading-7 text-navy">
                اختار منتجين من أيقونة الميزان اللي على صورة المنتج وهتلاقيهم هنا.
              </p>
            )}
            {compareMode && compareLimitHit && (
              <p role="status" className="mb-4 rounded-xl bg-gold/15 px-4 py-3 text-sm font-bold text-navy">
                تقدر تقارن لحد 3 منتجات. شيل منتج عشان تضيف غيره.
              </p>
            )}
            {filteredProducts.length === 0 ? (
              <div className="card p-8 text-center">
                {searchTerm.trim() ? (
                  <>
                    <p className="text-lg font-extrabold text-navy">مفيش نتائج لـ «{searchTerm.trim()}»</p>
                    <p className="mt-2 text-sm text-navy/70">جرّب كلمة تانية، أو اختار من دول:</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-extrabold text-navy">مفيش منتجات مطابقة للفلاتر دي</p>
                    <p className="mt-2 text-sm text-navy/70">جرّب تشيل فلتر أو اتنين، أو اختار من دول:</p>
                  </>
                )}
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {sizeFromQuery(searchTerm) && (
                    <Link href={`/size/${sizeFromQuery(searchTerm)}`} className="rounded-full bg-navy px-4 py-2 text-sm font-bold text-white hover:bg-navy/90">
                      شوف كل المراتب مقاس {arabicDigits(String(sizeFromQuery(searchTerm)))} سم
                    </Link>
                  )}
                  <Link href="/shop" className="rounded-full border border-navy/15 px-4 py-2 text-sm font-bold text-navy hover:border-navy/40">شوف كل المراتب</Link>
                  <Link href="/medical-mattresses" className="rounded-full border border-navy/15 px-4 py-2 text-sm font-bold text-navy hover:border-navy/40">المراتب الطبية</Link>
                  <a href={buildWhatsappLink("السلام عليكم، بدور على مرتبة ومحتاج مساعدة في الاختيار")} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-[#188741] px-4 py-2 text-sm font-bold text-white">كلمنا واتساب</a>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                {visibleProducts.map((p, i) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    eager={i < 6}
                    compareMode={compareMode}
                    isComparing={compareIds.includes(p.id)}
                    onToggleCompare={toggleCompare}
                  />
                ))}
              </div>
            )}
            {paginated ? (
              <div className="mt-8 flex items-center justify-center gap-3">
                {initialPage > 1 && (
                  <Link
                    href={initialPage - 1 === 1 ? "/shop" : `/shop/page/${initialPage - 1}`}
                    className="rounded-xl border border-navy/20 px-5 py-3 text-sm font-bold text-navy transition hover:border-gold"
                  >
                    الصفحة السابقة
                  </Link>
                )}
                <span className="text-sm font-bold text-navy/60">صفحة {initialPage}</span>
                {remaining > 0 && (
                  <Link
                    href={`/shop/page/${initialPage + 1}`}
                    className="rounded-xl border border-navy/20 px-5 py-3 text-sm font-bold text-navy transition hover:border-gold"
                  >
                    الصفحة التالية
                  </Link>
                )}
              </div>
            ) : remaining > 0 && (
              <div className="mt-8 text-center">
                <p className="mb-3 text-sm text-navy/70">
                  معروض {visibleProducts.length} من {filteredProducts.length} منتج
                </p>
                <button
                  type="button"
                  onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                  className="rounded-xl border border-navy/20 px-6 py-3 text-sm font-bold text-navy transition hover:border-gold"
                >
                  عرض المزيد ({Math.min(PAGE_SIZE, remaining)} منتج)
                </button>
              </div>
            )}
          </div>
        </div>

        {compareProducts.length >= 2 && (
          <div className="mt-16">
            <h2 className="section-title mb-6">مقارنة الموديلات</h2>
            <CompareTable items={compareProducts} sizeId={filters.sizeId === "all" ? undefined : filters.sizeId} />
          </div>
        )}
      </main>
      <Footer />

      {compareMode && (
        <CompareBar
          compareIds={compareIds}
          onRemove={(id) => setCompareIds((prev) => prev.filter((p) => p !== id))}
          onClear={() => setCompareIds([])}
        />
      )}
    </>
  );
}
