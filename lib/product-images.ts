import { imageVersions } from "./image-versions";

// نسخة الصورة في الرابط: بصمة من محتواها. الصور بتتخدم من الكاش سنة كاملة،
// فلو الملف اتغير من غير ما الرابط يتغير، المتصفح بيفضل يعرض النسخة القديمة.
export function versionedImage(src: string): string {
  const version = imageVersions[src];
  if (!version) return src;
  return `${src}${src.includes("?") ? "&" : "?"}v=${version}`;
}

// صور المنتجات المخزّنة على الموقع: جانب الأصل (1000 بكسل) فيه نسخة 480 بكسل بنفس الاسم + "-480".
const LOCAL_BRANDED = /^\/img\/branded\/[^/]+\.webp$/;

function localVariant(src: string, suffix: string): string {
  return src.replace(/\.webp$/, `${suffix}.webp`);
}

// الصور اللي جاية من Shopify: نفس الصورة بتتخدم بأي عرض من الـCDN نفسه.
function isShopifyCdn(src: string): boolean {
  try {
    const url = new URL(src);
    return (
      url.hostname === "cdn.shopify.com" &&
      (url.pathname.includes("/cdn/shop/") || url.pathname.includes("/s/files/"))
    );
  } catch {
    return false;
  }
}

export function productImageAtWidth(src: string, width: number): string {
  // الصور المحلية: بنختار أقرب نسخة موجودة بدل ما نحمّل الأصل 1000 بكسل في مربع صغير.
  if (LOCAL_BRANDED.test(src)) {
    if (width <= 200) return versionedImage(localVariant(src, "-200"));
    return versionedImage(width <= 480 ? localVariant(src, "-480") : src);
  }
  if (isShopifyCdn(src)) {
    const url = new URL(src);
    url.searchParams.set("width", String(width));
    return url.toString();
  }
  return versionedImage(src);
}

export function productImageSrcSet(src: string): string | undefined {
  if (isShopifyCdn(src)) {
    return [320, 480, 640, 960].map((width) => `${productImageAtWidth(src, width)} ${width}w`).join(", ");
  }
  // صور المنتجات المخزّنة على الموقع نفسه: عندنا نسخة 480 بكسل جاهزة، فالمتصفح ينزل الأصغر على الموبايل.
  if (LOCAL_BRANDED.test(src)) {
    return `${versionedImage(localVariant(src, "-480"))} 480w, ${versionedImage(src)} 1000w`;
  }
  return undefined;
}

// مصغّرة المعرض والسلة: نسخة 480 بكسل بدل الأصل.
export function productThumbnail(src: string): string {
  return productImageAtWidth(src, 200);
}
