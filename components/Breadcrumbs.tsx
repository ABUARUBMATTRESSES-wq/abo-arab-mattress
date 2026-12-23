import Link from "next/link";
import { breadcrumbJsonLd, type Crumb } from "@/lib/seo";

// مسار تنقّل ظاهر + نفس المسار كبيانات منظمة (BreadcrumbList).
export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const jsonLd = breadcrumbJsonLd(items);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav aria-label="مسار التنقل" className="container-app pt-4 text-xs text-navy/70">
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((item, index) => (
            <li key={item.path} className="flex items-center gap-1.5">
              {index > 0 && <span aria-hidden="true" className="text-navy/70">/</span>}
              {index === items.length - 1 ? (
                <span className="font-bold text-navy/80">{item.name}</span>
              ) : (
                <Link href={item.path} className="-my-3 inline-flex min-h-11 items-center hover:text-gold-dark hover:underline">
                  {item.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
