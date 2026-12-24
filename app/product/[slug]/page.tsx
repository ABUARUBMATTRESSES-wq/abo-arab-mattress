import { notFound } from "next/navigation";
import { getProductBySlug, products } from "@/lib/products";
import { getProductBrand } from "@/lib/brands";
import { getCardSummary } from "@/lib/card-summary";
import { absUrl, productMetaDescription, type Crumb } from "@/lib/seo";
import { siteConfig } from "@/lib/config";
import { versionedImage, productImageAtWidth } from "@/lib/product-images";
import ProductDetailClient from "./ProductDetailClient";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

// وصف الكارت لكل منتج، محسوب مرة واحدة عشان نعرف الأوصاف المكررة بين المنتجات.
const summaryBySlug = new Map<string, string>();
const summaryCounts = new Map<string, number>();
for (const item of products) {
  const summary = getCardSummary(item);
  const value = summary && summary !== item.name ? summary : item.shortDescription;
  summaryBySlug.set(item.slug, value);
  summaryCounts.set(value, (summaryCounts.get(value) ?? 0) + 1);
}

// وصف الميتا: وصف الكارت لو طويل ومش مكرر، وإلا وصف من حقائق الكتالوج.
function metaDescription(product: (typeof products)[number]): string {
  const base = summaryBySlug.get(product.slug) ?? product.shortDescription;
  const duplicated = (summaryCounts.get(base) ?? 0) > 1;
  if (base.trim().length < 70 || duplicated) return productMetaDescription(product, base);
  return base;
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const product = getProductBySlug(params.slug);
  if (!product) return {};
  const description = metaDescription(product);
  const image = product.images[0] ? absUrl(versionedImage(product.images[0])) : undefined;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const product = getProductBySlug(params.slug);
  if (!product) notFound();
  const prices = product.variantPrices.map((v) => v.price).filter((n) => Number.isFinite(n) && n > 0);
  const brand = getProductBrand(product.name);
  const productUrl = absUrl(`/product/${product.slug}`);
  const jsonLd =
    prices.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.shortDescription,
          image: product.images.slice(0, 3).map((src) => absUrl(versionedImage(src))),
          sku: product.id,
          ...(brand ? { brand: { "@type": "Brand", name: brand.name } } : {}),
          url: productUrl,
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "EGP",
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            offerCount: prices.length,
            url: productUrl,
            itemCondition: "https://schema.org/NewCondition",
            availability: "https://schema.org/InStock",
            // شروط الشحن المعلنة على الموقع: 500 ج.م في القاهرة والجيزة تحت حد الشحن المجاني،
            // و300 ج.م لكل مرتبة في باقي المحافظات، والتوصيل من 24 لـ72 ساعة.
            shippingDetails: [
              {
                "@type": "OfferShippingDetails",
                shippingDestination: { "@type": "DefinedRegion", addressCountry: "EG", addressRegion: ["القاهرة", "الجيزة"] },
                shippingRate: { "@type": "MonetaryAmount", value: siteConfig.shippingFee, currency: "EGP" },
                deliveryTime: {
                  "@type": "ShippingDeliveryTime",
                  handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
                  transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
                },
              },
              {
                "@type": "OfferShippingDetails",
                shippingDestination: { "@type": "DefinedRegion", addressCountry: "EG" },
                shippingRate: { "@type": "MonetaryAmount", value: 300, currency: "EGP" },
                deliveryTime: {
                  "@type": "ShippingDeliveryTime",
                  handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
                  transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
                },
              },
            ],
            hasMerchantReturnPolicy: {
              "@type": "MerchantReturnPolicy",
              applicableCountry: "EG",
              returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
              merchantReturnDays: 14,
              returnMethod: "https://schema.org/ReturnByMail",
              returnFees: "https://schema.org/ReturnShippingFees",
            },
          },
        }
      : null;
  const crumbs: Crumb[] = [{ name: "الرئيسية", path: "/" }, { name: "المتجر", path: "/shop" }];
  if (brand) crumbs.push({ name: brand.name, path: `/brand/${brand.id}` });
  crumbs.push({ name: product.name, path: `/product/${product.slug}` });
  return (
    <>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absUrl(c.path) })),
      }).replace(/</g, "\\u003c") }} />
      {/* الصورة اللي بتظهر أول حاجة: بنقول للمتصفح يبدأ تحميلها بدري (نفس رابط الصورة المعروض) */}
      {product.images[0] && (
        <link rel="preload" as="image" href={productImageAtWidth(product.images[0], 480)} fetchPriority="high" />
      )}
      <ProductDetailClient product={product} />
    </>
  );
}
