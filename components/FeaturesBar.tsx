import Link from "next/link";
import { ShieldCheck, Truck, RefreshCw, type LucideIcon } from "lucide-react";
import { siteConfig } from "@/lib/config";

const features: { icon: LucideIcon; title: string; desc: string; href?: string }[] = [
  { icon: ShieldCheck, title: "الضمان", desc: "تفاصيل الضمان في صفحة كل منتج", href: "/warranty-policy" },
  {
    icon: Truck,
    title: "الشحن",
    desc: `مجاني للقاهرة والجيزة للطلبات ${siteConfig.freeShippingThreshold.toLocaleString("ar-EG")} ${siteConfig.currency} أو أكثر`,
    href: "/shipping-policy",
  },
  { icon: RefreshCw, title: "الاستبدال", desc: "حسب سياسة الاستبدال والاسترجاع", href: "/returns-policy" },
];

export default function FeaturesBar() {
  return (
    <section className="border-b border-navy/10 bg-white">
      <div className="container-app grid grid-cols-1 divide-y divide-navy/[0.07] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {features.map((f) => (
          <div key={f.title} className="flex items-center justify-center gap-3 px-4 py-5 text-right sm:py-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F6F1E6] text-gold-dark">
              <f.icon size={19} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-extrabold text-navy">{f.title}</p>
              {f.desc &&
                (f.href ? (
                  <Link href={f.href} className="text-xs font-semibold text-navy/70 transition hover:text-gold-dark">
                    {f.desc}
                  </Link>
                ) : (
                  <p className="text-xs text-navy/70">{f.desc}</p>
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
