import type { MetadataRoute } from "next";
import { products } from "@/lib/products";
import { brands } from "@/lib/brands";
import { guides } from "@/lib/mattress-guides";

export const dynamic = "force-static";

const SITE_URL = "https://abo-arab-mattress.pages.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/shop`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/offers`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/mattress-guide`, changeFrequency: "monthly", priority: 0.7 },
    ...guides.map((g) => ({ url: `${SITE_URL}/mattress-guide/${g.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/advisor`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/size-guide`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/showroom`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/accessories`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/toppers`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/pillows`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/medical-mattresses`, changeFrequency: "monthly", priority: 0.7 },
    ...[80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200].map((w) => ({ url: `${SITE_URL}/size/${w}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...brands.map((b) => ({ url: `${SITE_URL}/brand/${b.id}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/returns-policy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/shipping-policy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/warranty-policy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/privacy-policy`, changeFrequency: "yearly", priority: 0.2 },
  ];
  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}/product/${p.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));
  return [...staticRoutes, ...productRoutes];
}
