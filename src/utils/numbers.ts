const arabicDigits: Record<string, string> = {
  '0': '٠', '1': '١', '2': '٢', '3': '٣', '4': '٤',
  '5': '٥', '6': '٦', '7': '٧', '8': '٨', '9': '٩',
};

const englishDigits: Record<string, string> = {
  '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
  '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
};

export function toArabicNumerals(num: number): string {
  const localeDigits = typeof navigator !== 'undefined' && navigator.language?.startsWith('ar')
    ? arabicDigits
    : englishDigits;
  return String(num).replace(/\d/g, (d) => localeDigits[d] ?? d);
}

export function formatTotal(num: number): string {
  return `(${toArabicNumerals(num)})`;
}

export function isUnlimited(value: number | null | undefined): boolean {
  return value == null || value < 3;
}
