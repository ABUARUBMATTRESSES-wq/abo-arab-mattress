import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import WhatsappFloatButton from "@/components/WhatsappFloatButton";
import MetaPixelScript from "@/components/MetaPixelScript";
import { siteConfig } from "@/lib/config";

// خط Cairo متخزّن على الموقع نفسه (public/fonts) ومعرّف في globals.css، من غير طلب لجوجل.
const SITE_URL = "https://abo-arab-mattress.pages.dev";
const SITE_DESCRIPTION = "أبوعرب للمراتب والمفروشات في مدينة نصر. مراتب يانسن، انجلندر، تاكي، فوربد، وندر لاند، سليب هاي ودروم، توصيل لكل المحافظات وضمان 10 سنين.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "أبوعرب للمراتب والمفروشات مدينة نصر",
    template: "%s | أبوعرب للمراتب مدينة نصر",
  },
  description: SITE_DESCRIPTION,
  keywords: ["مراتب", "مفروشات", "مخدات", "واقي مرتبة", "أبو عرب", "مراتب طبية"],
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: siteConfig.brandNameAr,
    title: "أبوعرب للمراتب والمفروشات مدينة نصر",
    description: SITE_DESCRIPTION,
    images: [{ url: "/1-og-share.png", width: 1200, height: 630, alt: "مراتب و مفروشات أبو عرب" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "أبوعرب للمراتب والمفروشات مدينة نصر",
    description: SITE_DESCRIPTION,
    images: ["/1-og-share.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preload" href="/fonts/1-cairo-arabic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* اتصال بدري بنفس النطاق اللي بيتم عليه طلب البيكسل — مفيش أي تحميل إضافي */}
        <link rel="preconnect" href="https://connect.facebook.net" crossOrigin="anonymous" />
      </head>
      <body className="pb-14 font-cairo antialiased md:pb-0">
        <MetaPixelScript />
        <CartProvider>
          {children}
          <WhatsappFloatButton />
        </CartProvider>
      </body>
    </html>
  );
}
