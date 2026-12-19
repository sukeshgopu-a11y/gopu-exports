// Integer grams avoid rounding away a partial pack. Accept Arabic keyboard digits too.
function positiveInteger(raw: string) {
  const normalized = raw.trim().replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) % 16));
  if (!/^\d{1,9}$/.test(normalized)) return 0;
  return Number(normalized);
}

export function packCount(orderKg: string, packGrams: string) {
  const weight = positiveInteger(orderKg) * 1000;
  const size = positiveInteger(packGrams);
  return weight && size ? { full: Math.floor(weight / size), remaining: weight % size } : null;
}
