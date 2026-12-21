"use client";

import Link from "next/link";
import { useState } from "react";
import { allSizesList } from "@/lib/products";

// أزرار العرض والطول كلها من المقاسات الموجودة فعلًا في الكتالوج (allSizesList)،
// والتركيبات اللي مش موجودة بتتعرض معطّلة بدل ما تودّي العميل لصفحة فاضية.
const num = (n: number | undefined): n is number => typeof n === "number" && n > 0;
const widths = Array.from(new Set(allSizesList.map((s) => s.widthCm).filter(num))).sort((a, b) => a - b);
const lengths = Array.from(new Set(allSizesList.map((s) => s.lengthCm).filter(num))).sort((a, b) => a - b);
const exists = (w: number, l: number) => allSizesList.some((s) => s.widthCm === w && s.lengthCm === l);
// الأرقام عربي زي باقي الموقع
const ar = (n: number) => n.toLocaleString("ar-EG", { useGrouping: false });

const chip = "rounded-full border px-3 py-2 text-sm font-bold transition";
const chipOn = "border-[#85691a] bg-[#85691a] text-white";
const chipOff = "border-navy/15 bg-white text-navy hover:border-[#85691a]";
const chipDead = "cursor-not-allowed border-navy/10 bg-navy/5 text-navy/30";

export default function SizePicker() {
  const [width, setWidth] = useState<number | null>(null);
  const [length, setLength] = useState<number | null>(null);
  const ready = width !== null && length !== null && exists(width, length);

  return (
    <section className="container-app py-10 sm:py-12">
      <div className="mx-auto max-w-3xl rounded-3xl bg-navy/5 p-5 sm:p-8">
        <h2 className="text-center text-xl font-extrabold text-navy sm:text-2xl">اختار مقاس سريرك</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm leading-7 text-navy/70">
          قيس السرير من جوه بالسنتيمتر، واختار العرض والطول. هتوريك المراتب المتاحة بالمقاس ده.
        </p>

        <div className="mt-6">
          <p className="mb-2 text-sm font-extrabold text-navy">العرض (سم)</p>
          <div className="flex flex-wrap gap-2">
            {widths.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWidth(w)}
                aria-pressed={width === w}
                className={`${chip} ${width === w ? chipOn : chipOff}`}
              >
                {ar(w)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <p className="mb-2 text-sm font-extrabold text-navy">الطول (سم)</p>
          <div className="flex flex-wrap gap-2">
            {lengths.map((l) => {
              const dead = width !== null && !exists(width, l);
              return (
                <button
                  key={l}
                  type="button"
                  disabled={dead}
                  onClick={() => setLength(l)}
                  aria-pressed={length === l}
                  className={`${chip} ${dead ? chipDead : length === l ? chipOn : chipOff}`}
                >
                  {ar(l)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 text-center">
          {ready ? (
            <Link
              href={`/shop?size=${width}x${length}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#85691a] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-navy"
            >
              شوف المراتب مقاس {ar(width!)} × {ar(length!)}
            </Link>
          ) : (
            <p className="text-sm text-navy/60">اختار العرض والطول وهنعرضلك المتاح.</p>
          )}
        </div>
      </div>
    </section>
  );
}
