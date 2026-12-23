import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import FeaturesBar from "@/components/FeaturesBar";
import Categories from "@/components/Categories";
import SizePicker from "@/components/SizePicker";
import BrandsSection from "@/components/BrandsSection";
import FeaturedProducts from "@/components/FeaturedProducts";
import Testimonials from "@/components/Testimonials";
import FaqSection from "@/components/FaqSection";
import CountUpStats from "@/components/CountUpStats";
import { siteConfig } from "@/lib/config";
import { brands } from "@/lib/brands";
import { faqs } from "@/lib/catalog-helpers";
import { absUrl, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// بيانات منظّمة للمعرض: كلها من إعدادات الموقع المنشورة أصلًا (العنوان، الهاتف، السوشيال) ومواعيد العمل المؤكدة (١٢ ظهرًا حتى ١٠ مساءً يوميًا).
const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": ["MattressStore", "FurnitureStore"],
  "@id": `${SITE_URL}/#business`,
  name: siteConfig.brandNameAr,
  url: SITE_URL,
  logo: absUrl("/brand-mark.svg"),
  image: [absUrl("/1-og-share.png")],
  telephone: "+2" + siteConfig.phoneDisplay,
  address: {
    "@type": "PostalAddress",
    streetAddress: siteConfig.address,
    addressLocality: "مدينة نصر",
    addressRegion: "القاهرة",
    addressCountry: "EG",
  },
  areaServed: { "@type": "Country", name: "مصر" },
  paymentAccepted: "الدفع عند الاستلام",
  hasMap: siteConfig.mapsUrl,
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "12:00",
      closes: "22:00",
    },
  ],
  sameAs: [siteConfig.social.facebook, siteConfig.social.instagram, siteConfig.social.tiktok],
};

// نفس الأسئلة المعروضة في قسم «الأسئلة الشائعة» بالصفحة — من غير أي سؤال أو إجابة إضافية.
const faqItems = [
  {
    question: "بتنفذوا مقاسات خاصة؟",
    answer: "أيوه، بننفّذ مقاسات خاصة حسب الطلب. تواصل معانا على واتساب وهنوضحلك التفاصيل",
  },
  ...faqs,
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      {/* صورة الهيرو أول حاجة بتظهر في الرئيسية: تحميلها يبدأ بدري */}
      <link rel="preload" as="image" href="/img/15-5-hero-bedroom-600.webp" imageSrcSet="/img/15-5-hero-bedroom-600.webp 600w, /img/5-hero-bedroom.webp 900w" imageSizes="100vw" fetchPriority="high" />
      <Header />
      <main>
        <Hero />
        <FeaturesBar />
        <CountUpStats
          stats={[
            { value: 10, label: "سنين ضمان على المراتب" },
            { value: brands.length, label: "براندات مراتب" },
            { value: 27, label: "محافظة بنوصّل لها" },
          ]}
        />
        <Categories />
        <SizePicker />
        <BrandsSection />
        <FeaturedProducts />
        <Testimonials />
        <FaqSection />
      </main>
      <Footer />
    </>
  );
}
