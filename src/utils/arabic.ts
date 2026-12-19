/**
 * Arabic text normalization for accurate, forgiving search across
 * Alef forms, Taa Marbuta, Alef Maksura, diacritics, and numerals.
 */
export function normalizeArabic(input: string): string {
  if (!input) return '';
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // Remove tashkeel & tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\s+/g, ' ')
    .trim();
}

export function arabicIncludes(source: string, query: string): boolean {
  const normQuery = normalizeArabic(query);
  if (!normQuery) return true;
  const normSource = normalizeArabic(source);
  // Match all space-separated tokens for smarter multi-word Arabic search
  const tokens = normQuery.split(' ').filter(Boolean);
  return tokens.every((token) => normSource.includes(token));
}
