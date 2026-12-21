import Link from "next/link";
import { Phone, MapPin, MessageCircle } from "lucide-react";
import SocialLinks from "@/components/SocialLinks";
import { siteConfig, buildWhatsappLink } from "@/lib/config";

export default function Footer({ faqNewTab = false, faqHref = "/#faq" }: { faqNewTab?: boolean; faqHref?: string }) {
  return (
    <footer className="mt-16 bg-navy text-white">
      <div className="container-app grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:py-14">
        <div>
          <div className="mb-4 flex items-center gap-2.5">
            <img src="/brand-mark.svg" alt="شعار أبو عرب" width="44" height="56" className="h-11 w-9 shrink-0 object-contain" />
            <p className="text-base font-extrabold">{siteConfig.brandNameAr}</p>
          </div>
          <p className="text-[13px] leading-7 text-white/60">
            تصفح المراتب والمخدات وواقي المرتبة وطبقات التطرية من أبو عرب.
          </p>
          <div className="mt-5"><SocialLinks dark /></div>
        </div>

        <div>
          <p className="mb-4 text-[13px] font-extrabold text-gold">تسوق</p>
          <ul className="space-y-2.5 text-[13px] text-white/65">
            <li><Link href="/shop?category=mattresses" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">مراتب</Link></li>
            <li><Link href="/mattress-guide" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">دليل شراء المراتب</Link></li>
            <li><Link href="/medical-mattresses" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">مراتب طبية</Link></li>
            <li><Link href="/pillows" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">مخدات</Link></li>
            <li><Link href="/shop?category=protectors" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">واقي مرتبة</Link></li>
            <li><Link href="/toppers" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">طبقات تطرية</Link></li>
            <li><Link href="/accessories" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">الإكسسوارات</Link></li>
            <li><Link href="/shop?compare=1" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">مقارنة الموديلات</Link></li>
            <li className="pt-2">
              <span className="mb-2 block text-[12px] font-bold text-white/50">مراتب بمقاس العرض</span>
              <span className="flex flex-wrap gap-x-3 gap-y-1.5">
                {[80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200].map((w) => (
                  <Link key={w} href={`/size/${w}`} className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">{w} سم</Link>
                ))}
              </span>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-[13px] font-extrabold text-gold">خدمة العملاء</p>
          <ul className="space-y-2.5 text-[13px] text-white/65">
            <li><Link href="/contact" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">تواصل معنا</Link></li>
            <li><Link href="/cart" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">سلة المشتريات</Link></li>
            <li><Link href="/contact" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">استفسارات الضمان والاستبدال</Link></li>
            <li><Link href={faqHref} {...(faqNewTab ? { target: "_blank", rel: "noreferrer" } : {})} className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">الأسئلة الشائعة</Link></li>
            <li><Link href="/returns-policy" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">سياسة الاستبدال والاسترجاع</Link></li>
            <li><Link href="/shipping-policy" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">الشحن والتوصيل</Link></li>
            <li><Link href="/warranty-policy" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">الضمان</Link></li>
            <li><Link href="/privacy-policy" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">سياسة الخصوصية</Link></li>
            <li><Link href="/terms" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">شروط الاستخدام</Link></li>
            <li><Link href="/about" className="inline-flex min-h-11 items-center px-2 -mx-2 transition hover:text-white">من نحن</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-[13px] font-extrabold text-gold">تواصل معنا</p>
          <ul className="space-y-3 text-[13px] text-white/65">
            <li><a href={`tel:${siteConfig.phoneDisplay}`} className="flex min-h-11 items-center gap-2 transition hover:text-white"><Phone size={15} className="shrink-0 text-gold" /><span dir="ltr">{siteConfig.phoneDisplay}</span></a></li>
            <li><a href={`tel:${siteConfig.phonePersonal}`} className="flex min-h-11 items-center gap-2 transition hover:text-white"><Phone size={15} className="shrink-0 text-gold" /><span dir="ltr">{siteConfig.phonePersonal}</span></a></li>
            <li><a href={buildWhatsappLink("السلام عليكم، حابب أستفسر عن منتجاتكم")} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 transition hover:text-white"><MessageCircle size={15} className="shrink-0 text-gold" /> تواصل معنا عبر واتساب</a></li>
            <li>
              <a href={siteConfig.mapsUrl} target="_blank" rel="noreferrer" className="flex items-start gap-2 transition hover:text-white">
                <MapPin size={15} className="mt-1 shrink-0 text-gold" />
                <span>
                  {siteConfig.address}
                  <span className="mt-1 block text-[12px] font-bold text-gold">الوصول للمعرض</span>
                </span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-[12px] text-white/70">
        © {new Date().getFullYear()} {siteConfig.brandNameAr}، جميع الحقوق محفوظة
      </div>
    </footer>
  );
}
