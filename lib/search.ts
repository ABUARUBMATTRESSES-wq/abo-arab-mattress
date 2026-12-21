// البحث: الأرقام العربية واللاتينية، ورقم من ٨٠ لـ ٢٠٠ بيتفسّر كمقاس مرتبة.
const ARABIC = "٠١٢٣٤٥٦٧٨٩";

export function toLatinDigits(text: string): string {
  return text.replace(/[٠-٩]/g, (d) => String(ARABIC.indexOf(d)));
}

export function sizeFromQuery(raw: string): number | null {
  const latin = toLatinDigits(raw ?? "").trim();
  const match = latin.match(/(\d{2,3})/);
  if (!match) return null;
  const value = Number(match[1]);
  return value >= 80 && value <= 200 ? value : null;
}

export function searchHref(raw: string): string {
  const size = sizeFromQuery(raw);
  if (size) return `/size/${size}`;
  const value = (raw ?? "").trim();
  return value ? `/shop?q=${encodeURIComponent(value)}` : "/shop";
}

export type SearchItem = { label: string; href: string; kind: "منتج" | "براند" | "مقاس"; keys: string };

// تطبيع بسيط: أرقام لاتينية + همزات وتاء مربوطة عشان «مخده» تلاقي «مخدة»
function normalize(text: string): string {
  return toLatinDigits(text)
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchSuggestions(items: SearchItem[], raw: string, limit = 6): SearchItem[] {
  const query = normalize(raw);
  if (!query) return [];
  const scored: { item: SearchItem; score: number }[] = [];
  for (const item of items) {
    const label = normalize(item.label);
    const keys = normalize(`${item.label} ${item.keys}`);
    const at = keys.indexOf(query);
    if (at === -1) continue;
    scored.push({ item, score: (label.startsWith(query) ? 0 : 500) + at + (item.kind === "منتج" ? 0 : 40) });
  }
  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, limit).map((entry) => entry.item);
}
