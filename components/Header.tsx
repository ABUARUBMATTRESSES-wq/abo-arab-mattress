"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, Search, ShoppingCart, ChevronDown, Phone } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { siteConfig } from "@/lib/config";
import { matchSuggestions, searchHref, type SearchItem } from "@/lib/search";
import AnnouncementBar from "@/components/AnnouncementBar";
import OfferCard from "@/components/OfferCard";
import ExitOfferCard from "@/components/ExitOfferCard";

// ٤ روابط أساسية بس في الصف، والباقي في قائمة «المزيد» — عشان الزائر يلاقي اللي بيدور عليه بسرعة.
const primaryLinks = [
  { href: "/shop?category=mattresses", label: "مراتب" },
  { href: "/shop?category=pillows", label: "مخدات" },
  { href: "/shop?category=toppers", label: "طبقات تطرية" },
  { href: "/offers", label: "العروض" },
  { href: "/showroom", label: "المعرض" },
];

const moreLinks = [
  { href: "/shop?category=protectors", label: "واقي مرتبة" },
  { href: "/advisor", label: "مساعد الاختيار" },
  { href: "/size-guide", label: "دليل المقاسات" },
  { href: "/shop?compare=1", label: "مقارنة الموديلات" },
  { href: "/about", label: "من نحن" },
  { href: "/contact", label: "تواصل معنا" },
];

const mobileLinks = [{ href: "/", label: "الرئيسية" }, ...primaryLinks, ...moreLinks];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchItems, setSearchItems] = useState<SearchItem[]>([]);
  const suggestions = searchItems.length && query.trim() ? matchSuggestions(searchItems, query) : [];

  // فهرس الاقتراحات بيتحمّل أول ما خانة البحث تتفتح، عشان الصفحات تفضل خفيفة
  useEffect(() => {
    if (!searchOpen) return;
    let cancelled = false;
    import("@/lib/search-index")
      .then((mod) => { if (!cancelled) setSearchItems(mod.searchIndex); })
      .catch(() => { if (!cancelled) setSearchItems([]); });
    return () => { cancelled = true; };
  }, [searchOpen]);
  const { itemsCount } = useCart();
  const pathname = usePathname();

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-navy/10 bg-white/95 backdrop-blur">
      <AnnouncementBar />

      <div className="container-app flex h-16 items-center justify-between gap-2 sm:gap-3 lg:h-[76px]">
        <Link href="/" className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <img src="/brand-mark.svg" alt="شعار أبو عرب" width="44" height="56" className="h-11 w-8 shrink-0 object-contain sm:w-9 lg:h-12 lg:w-10" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[12px] font-extrabold tracking-tight text-navy min-[375px]:text-[13px] sm:text-[15px] lg:text-lg">{siteConfig.brandNameAr}</span>
            <span className="hidden text-[11px] font-semibold tracking-wide text-gold-dark sm:block">{siteConfig.slogan}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="أقسام الموقع">
          {primaryLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`whitespace-nowrap rounded-full px-3 py-2 text-sm font-bold transition ${
                pathname === link.href.split("?")[0] && !link.href.includes("?")
                  ? "bg-navy/[0.06] text-navy"
                  : "text-navy/75 hover:bg-navy/[0.04] hover:text-navy"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="group relative">
            <button
              type="button"
              className="flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-sm font-bold text-navy/75 transition hover:bg-navy/[0.04] hover:text-navy"
              aria-haspopup="true"
            >
              المزيد <ChevronDown size={16} className="transition group-hover:rotate-180" />
            </button>
            <div className="invisible absolute right-0 top-full z-50 w-56 translate-y-1 rounded-2xl border border-navy/10 bg-white p-2 opacity-0 shadow-[0_18px_40px_-24px_rgba(11,37,69,0.45)] transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
              {moreLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="block rounded-xl px-3 py-2.5 text-sm font-bold text-navy/75 transition hover:bg-navy/[0.04] hover:text-navy"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <a
            href={`tel:${siteConfig.phonePersonal}`}
            className="hidden items-center gap-2 rounded-full border border-navy/15 px-4 py-2 text-sm font-bold text-navy transition hover:border-gold hover:text-gold-dark xl:flex"
          >
            <Phone size={16} aria-hidden="true" />
            <span dir="ltr">{siteConfig.phonePersonal}</span>
          </a>
          <button
            type="button"
            aria-label="بحث"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((v) => !v)}
            className="relative flex h-10 w-9 items-center justify-center rounded-full text-navy transition after:absolute after:-inset-1.5 after:content-[''] hover:bg-navy/[0.05] sm:w-10"
          >
            {searchOpen ? <X size={20} /> : <Search size={20} />}
          </button>
          <Link
            href="/cart"
            aria-label="السلة"
            className="relative flex h-10 w-9 items-center justify-center rounded-full text-navy transition after:absolute after:-inset-1.5 after:content-[''] hover:bg-navy/[0.05] sm:w-10"
          >
            <ShoppingCart size={20} />
            {itemsCount > 0 && (
              <span className="absolute -top-0.5 -left-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold px-1 text-[11px] font-extrabold text-navy">
                {itemsCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            aria-label="القائمة"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="relative flex h-10 w-9 items-center justify-center rounded-full text-navy transition after:absolute after:-inset-1.5 after:content-[''] hover:bg-navy/[0.05] sm:w-10 lg:hidden"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-navy/10 bg-white">
          <div className="container-app py-3">
            <form
              action="/shop"
              method="get"
              onSubmit={(e) => {
                e.preventDefault();
                window.location.href = searchHref(query);
              }}
              role="search"
              className="relative mx-auto max-w-2xl"
            >
              <div className="flex items-center gap-2">
                <input
                  name="q"
                  aria-label="البحث عن منتج"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.currentTarget.value)}
                  autoComplete="off"
                  autoFocus
                  placeholder="دور على مرتبة، مخدة، واقي مرتبة..."
                  className="w-full rounded-full border border-navy/15 bg-white px-5 py-3 text-sm outline-none focus:border-gold"
                />
                <button type="submit" aria-label="ابحث" className="btn-primary !min-h-[46px] !px-5">
                  <Search size={18} />
                </button>
              </div>
              {suggestions.length > 0 && (
                <ul className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-navy/10 bg-white text-right shadow-xl">
                  {suggestions.map((item) => (
                    <li key={`${item.kind}-${item.href}-${item.label}`}>
                      <Link
                        href={item.href}
                        onClick={() => { setSearchOpen(false); setQuery(""); }}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition hover:bg-navy/[0.04]"
                      >
                        <span className="truncate font-bold text-navy">{item.label}</span>
                        <span className="shrink-0 text-[11px] font-bold text-navy/40">{item.kind}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </form>
          </div>
        </div>
      )}

      {open && (
        <div className="max-h-[70vh] overflow-y-auto border-t border-navy/10 bg-white lg:hidden">
          <nav className="container-app flex flex-col py-3" aria-label="أقسام الموقع">
            {mobileLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-[15px] font-bold text-navy/80 transition hover:bg-navy/[0.04] hover:text-navy"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
    {pathname !== "/offers" && <OfferCard />}
    {pathname !== "/offers" && <ExitOfferCard />}
    </>
  );
}
