import Link from "next/link";
import { ArrowLeft } from "lucide-react";

// كروت «ابدأ من احتياجك»: كل كارت بيروح لفلتر موجود فعلًا في المتجر (قسم أو مقاس أو سعر).
// النصوص بتوصف الفلتر نفسه، مفيش وعود صحية أو أرقام من عندنا.
const needs: { title: string; sub: string; href: string }[] = [
  { title: "للظهر", sub: "مراتب سوست منفصلة", href: "/shop?section=spring-pocket" },
  { title: "للأوزان التقيلة", sub: "مراتب سوست متصلة", href: "/shop?section=spring-connected" },
  { title: "للأزواج", sub: "مقاس ١٦٠ × ٢٠٠", href: "/shop?size=160x200" },
  { title: "أقل من ٥٠٠٠ جنيه", sub: "مراتب تحت ٥٠٠٠ جنيه", href: "/shop?max=5000" },
];

export default function NeedCards() {
  return (
    <section className="container-app pb-4 pt-2 sm:pb-6">
      <h2 className="section-title mb-3 text-center">ابدأ من احتياجك</h2>
      <p className="mx-auto mb-6 max-w-xl text-center text-sm leading-7 text-navy/70">
        اختار اللي يوصف حالتك، وهنوديك على المراتب المناسبة في المتجر.
      </p>
      <div className="mx-auto grid max-w-3xl grid-cols-2 gap-3 sm:gap-4">
        {needs.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className="card group flex flex-col justify-between gap-2 p-4 transition hover:shadow-md sm:p-5"
          >
            <span className="text-base font-extrabold text-navy sm:text-lg">{n.title}</span>
            <span className="flex items-center justify-between gap-2 text-xs text-navy/60 sm:text-sm">
              {n.sub}
              <ArrowLeft size={16} className="shrink-0 text-[#85691a]" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
