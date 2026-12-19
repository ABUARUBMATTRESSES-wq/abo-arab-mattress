// Keep the source image and version. Request only the display width from known image CDNs.
export function productImageAtWidth(src: string, width: number): string {
  try {
    const url = new URL(src);
    if (url.hostname !== "cdn.shopify.com") return src;
    if (!url.pathname.includes("/cdn/shop/") && !url.pathname.includes("/s/files/")) return src;
    url.searchParams.set("width", String(width));
    return url.toString();
  } catch { return src; }
}

export function productImageSrcSet(src: string): string | undefined {
  if (productImageAtWidth(src, 400) !== src) {
    return [320, 480, 640, 960].map((width) => `${productImageAtWidth(src, width)} ${width}w`).join(", ");
  }
  // صور المنتجات المخزّنة على الموقع نفسه: عندنا نسخة 480 بكسل جاهزة، فالمتصفح ينزل الأصغر على الموبايل.
  const local = /^\/img\/branded\/[^/]+\.webp$/.test(src);
  if (local) return `${src.replace(/\.webp$/, "-480.webp")} 480w, ${src} 1000w`;
  return undefined;
}
