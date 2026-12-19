export function formatNumber(amount: number): string {
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

export function formatCurrencyText(amount: number): string {
  return `${formatNumber(amount)} ر.س`;
}

export function getDiscountPercent(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function normalizeSaudiMobile(raw: string): string {
  const digits = raw
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\D/g, '');
  if (digits.startsWith('9665') && digits.length === 12) {
    return '0' + digits.slice(3);
  }
  if (digits.startsWith('5') && digits.length === 9) {
    return '0' + digits;
  }
  return digits;
}

export function isValidSaudiMobile(raw: string): boolean {
  const norm = normalizeSaudiMobile(raw);
  return /^05\d{8}$/.test(norm);
}

export function formatSaudiMobileDisplay(raw: string): string {
  const norm = normalizeSaudiMobile(raw);
  if (/^05\d{8}$/.test(norm)) {
    return `+966 ${norm.slice(1, 3)} ${norm.slice(3, 6)} ${norm.slice(6)}`;
  }
  return raw;
}

export function formatArabicDate(iso: string): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return iso;
  }
}

export function formatArabicDateTime(iso: string): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return iso;
  }
}

export const SAUDI_CITIES = [
  'الرياض',
  'جدة',
  'الدمام',
  'الخبر',
  'مكة المكرمة',
  'المدينة المنورة',
  'القصيم - بريدة',
  'أبها',
  'الطائف',
  'تبوك',
  'حائل',
  'الأحساء',
  'ينبع',
  'الجبيل',
];

export const RIYADH_DISTRICTS = [
  'ظهرة لبن',
  'العليا',
  'الملقا',
  'الياسمين',
  'النرجس',
  'حطين',
  'الصحافة',
  'الربوة',
  'السويدي',
  'الشفا',
  'الروضة',
  'النسيم',
  'قرطبة',
  'المونسية',
  'عرقة',
];
