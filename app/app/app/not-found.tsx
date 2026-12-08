import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { buildWhatsappLink } from "@/lib/config";

export const metadata: Metadata = {
  title: "الصفحة غير موجودة",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="container-app py-20">
        <div className="mx-auto max-w-xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-navy/5 text-gold-dark">
            <Search size={30} aria-hidden="true" />
          </span>
          <h1 className="section-title mt-6">الصفحة مش موجودة</h1>
          <p className="mt-3 leading-8 text-navy/70">
            الرابط اللي فتحته مش موجود أو اتغيّر. تقدر تتصفح المتجر من الأول، أو تسألنا على واتساب.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-gold">
              تصفح المتجر
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-navy/15 px-5 py-3 font-bold text-navy transition hover:bg-navy/5"
            >
              الصفحة الرئيسية
            </Link>
            <a
              href={buildWhatsappLink("السلام عليكم، حابب أستفسر عن منتجاتكم 🙏")}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-navy/15 px-5 py-3 font-bold text-navy transition hover:bg-navy/5"
            >
              اسألنا على واتساب
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
