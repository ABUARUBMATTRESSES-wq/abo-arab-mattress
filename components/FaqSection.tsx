"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { faqs } from "@/lib/catalog-helpers";

const faqsWithCustomSizes = [
  {
    question: "بتنفذوا مقاسات خاصة؟",
    answer: "أيوه، بننفّذ مقاسات خاصة حسب الطلب. تواصل معانا على واتساب وهنوضحلك التفاصيل",
  },
  ...faqs,
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="border-t border-navy/10 bg-white py-14 sm:py-16">
      <div className="container-app max-w-3xl">
        <div className="mb-8">
          <p className="section-kicker">مساعدة</p>
          <h2 className="section-title mt-2">الأسئلة الشائعة</h2>
          <p className="section-sub">إجابات على أكتر الأسئلة اللي بتوصلنا</p>
        </div>
        <div className="divide-y divide-navy/[0.08] border-y border-navy/[0.08]">
          {faqsWithCustomSizes.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 py-4 text-right"
                >
                  <span className="text-[15px] font-extrabold text-navy">{faq.question}</span>
                  <ChevronDown
                    size={20}
                    className={`shrink-0 text-gold-dark transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {isOpen && <p className="pb-5 text-sm leading-7 text-navy/70">{faq.answer}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
