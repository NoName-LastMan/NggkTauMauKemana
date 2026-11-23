/** Safe external contact link validator (forbids javascript: and data: URIs). */
export function sanitizeContactHref(rawContact: string): string {
  const trimmed = rawContact.trim();
  const digits = trimmed.replace(/[^\d+]/g, "");
  if (/^(\+?62|0)\d{8,14}$/.test(digits)) {
    const waNumber = digits.startsWith("0")
      ? `62${digits.slice(1)}`
      : digits.replace(/^\+/, "");
    return `https://wa.me/${waNumber}`;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Fallback to tel link only for numeric characters
  }
  if (/^\+?\d{8,15}$/.test(digits)) {
    return `tel:${digits}`;
  }
  return "#";
}

export function buildWhatsAppOrderHref(rawContact: string, message: string): string {
  const base = sanitizeContactHref(rawContact);
  if (base.startsWith("https://wa.me/")) {
    return `${base}?text=${encodeURIComponent(message)}`;
  }
  return base;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
