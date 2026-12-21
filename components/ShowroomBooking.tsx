"use client";

import { useMemo, useState } from "react";
import { CalendarCheck, MessageCircle } from "lucide-react";
import { siteConfig } from "@/lib/config";

// حجز تجربة في المعرض: ٣ مواعيد جاهزة + الاسم والموبايل → رسالة واتساب للمعرض.
// مفيش أي كتابة في قاعدة البيانات ومفيش أي علاقة بمسار الطلبات.

const DAY_FMT = new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Cairo" });
const SLOTS = ["٤ العصر", "٧ بالليل", "٩ بالليل"];

function cairoDayKey(offsetDays: number): string {
  const now = new Date();
  const cairoNow = new Date(now.toLocaleString("en-US", { timeZone: "Africa/Cairo" }));
  cairoNow.setDate(cairoNow.getDate() + offsetDays);
  return cairoNow.toISOString().slice(0, 10);
}

export default function ShowroomBooking() {
  const days = useMemo(() => [1, 2, 3].map((offset) => {
    const key = cairoDayKey(offset);
    const d = new Date(`${key}T12:00:00`);
    return { key, label: DAY_FMT.format(d) };
  }), []);
  const [dayIdx, setDayIdx] = useState(0);
  const [slot, setSlot] = useState(SLOTS[1]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const book = () => {
    const cleanPhone = phone.replace(/[^\d]/g, "");
    if (name.trim().length < 2) { setError("اكتب اسمك الأول."); return; }
    if (cleanPhone.length < 10) { setError("اكتب رقم موبايل صح."); return; }
    setError("");
    const text = [
      "حجز تجربة في المعرض — أبو عرب للمراتب",
      `الاسم: ${name.trim()}`,
      `الموبايل: ${cleanPhone}`,
      `اليوم: ${days[dayIdx].label}`,
      `الوقت: ${slot}`,
    ].join("\n");
    window.open(`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <section className="border-t border-navy/10 pt-5" aria-labelledby="booking-title">
      <h2 id="booking-title" className="flex items-center gap-2 font-extrabold text-navy">
        <CalendarCheck size={20} className="text-gold-dark" aria-hidden="true" /> احجز تجربة في المعرض
      </h2>
      <p className="mt-2 leading-8 text-navy/80">اختار اليوم والوقت اللي يناسبك، وسيب اسمك ورقمك، وهنبعتلك تأكيد على واتساب.</p>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-bold text-navy">اليوم</legend>
        <div className="flex flex-wrap gap-2">
          {days.map((d, i) => (
            <button
              key={d.key}
              type="button"
              onClick={() => setDayIdx(i)}
              aria-pressed={dayIdx === i}
              className={`rounded-full border px-4 py-2 text-sm font-bold transition ${dayIdx === i ? "border-gold bg-gold-gradient text-navy" : "border-navy/15 text-navy/75 hover:border-navy/40"}`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-bold text-navy">الوقت</legend>
        <div className="flex flex-wrap gap-2">
          {SLOTS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSlot(s)}
              aria-pressed={slot === s}
              className={`rounded-full border px-4 py-2 text-sm font-bold transition ${slot === s ? "border-gold bg-gold-gradient text-navy" : "border-navy/15 text-navy/75 hover:border-navy/40"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-bold text-navy">الاسم</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اسمك"
            className="w-full rounded-xl border border-navy/15 px-4 py-3 text-navy outline-none focus:border-navy/40"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold text-navy">الموبايل</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            dir="ltr"
            placeholder="01xxxxxxxxx"
            className="w-full rounded-xl border border-navy/15 px-4 py-3 text-navy outline-none focus:border-navy/40"
          />
        </label>
      </div>

      {error && <p className="mt-3 text-sm font-bold text-red-600">{error}</p>}

      <button type="button" onClick={book} className="btn-gold mt-4 inline-flex items-center gap-2">
        <MessageCircle size={18} aria-hidden="true" /> احجز عبر واتساب
      </button>

      <ul className="mt-5 space-y-1.5 border-t border-navy/10 pt-4 text-sm text-navy/75">
        <li>• قيس عرض وطول سريرك من جوه البيت قبل ما تيجي، وقولنا المقاس.</li>
        <li>• لو عايز تشوف موديل بعينه، اكتبه في الرسالة عشان نأكدلك إنه موجود للعرض.</li>
        <li>• التجربة مجانية ومفيش أي التزام بالشراء.</li>
      </ul>
    </section>
  );
}
