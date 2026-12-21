import Link from "next/link";
import { siteConfig } from "@/lib/config";

// الشريط المتحرك فوق الصفحة. النصوص الثلاثة الأولى هي نفس نصوص الشريط الثابت المنشورة أصلًا (بدون أي تغيير).
// نصوص العروض الجديدة: تتضاف في المصفوفة offers بعد موافقة صاحب الموقع على نصها، وفاضية لحد دلوقتي.
const offers: { href: string; text: string }[] = [];

export default function AnnouncementBar() {
  const items = [
    {
      href: "/shipping-policy",
      text: `الشحن مجاني للقاهرة والجيزة للطلبات ${siteConfig.freeShippingThreshold.toLocaleString("ar-EG")} ${siteConfig.currency} أو أكثر`,
    },
    { href: "/warranty-policy", text: "ضمان 10 سنوات على المراتب" },
    { href: "/shipping-policy", text: "استلام من المعرض مباشرة" },
    ...offers,
  ];
  const row = (copy: number) => (
    <ul className="flex shrink-0 items-center" aria-hidden={copy === 1 ? true : undefined}>
      {items.map((it, i) => (
        <li key={`${copy}-${i}`} className="flex items-center">
          <Link
            href={it.href}
            tabIndex={copy === 1 ? -1 : undefined}
            className="flex min-h-[44px] items-center whitespace-nowrap px-4 text-[12px] font-bold text-navy/80 hover:text-navy sm:px-5 sm:text-[13px]"
          >
            {it.text}
          </Link>
          <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-gold" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="announce border-b border-navy/10 bg-[#F6F1E6]" role="region" aria-label="إعلانات المعرض">
      <div dir="ltr" className="announce-fade overflow-hidden">
        <div dir="rtl" className="announce-track flex w-max items-center py-2">
          {row(0)}
          {row(1)}
        </div>
      </div>
    </div>
  );
}
