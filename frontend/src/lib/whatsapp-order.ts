import { formatRupiah } from "./validators";

export interface OrderNoteItem {
  id: string;
  nama: string;
  harga: number;
  qty: number;
}

export function calculateOrderEstimate(items: OrderNoteItem[]): {
  totalItems: number;
  estimatedTotal: number;
} {
  let totalItems = 0;
  let estimatedTotal = 0;

  for (const item of items) {
    const safeQty = Math.max(0, Math.floor(Number(item.qty) || 0));
    const safePrice = Math.max(0, Number(item.harga) || 0);
    if (safeQty <= 0) continue;
    totalItems += safeQty;
    estimatedTotal += safeQty * safePrice;
  }

  return { totalItems, estimatedTotal };
}

export function buildMultiItemWhatsAppMessage(params: {
  umkmNama: string;
  items: OrderNoteItem[];
  buyerNote?: string;
  storefrontUrl?: string;
}): string {
  const validItems = params.items.filter((i) => Math.floor(Number(i.qty) || 0) > 0);
  if (validItems.length === 0) {
    return `Halo ${params.umkmNama}, saya melihat etalase Anda di Pasar Lokal Pintar dan ingin bertanya mengenai ketersediaan produk.`;
  }

  const { estimatedTotal } = calculateOrderEstimate(validItems);
  const lines = [
    `Halo ${params.umkmNama}, saya ingin menanyakan ketersediaan dan memesan daftar berikut melalui Pasar Lokal Pintar:`,
    "",
    ...validItems.map((item, idx) => {
      const qty = Math.floor(item.qty);
      const sub = qty * Math.max(0, item.harga);
      return `${idx + 1}. ${item.nama} (${qty} x ${formatRupiah(item.harga)}) = ${formatRupiah(sub)}`;
    }),
    "",
    `Perkiraan total referensi: ${formatRupiah(estimatedTotal)}`,
  ];

  const cleanNote = params.buyerNote?.trim();
  if (cleanNote) {
    lines.push(`Catatan pembeli: ${cleanNote}`);
  }
  if (params.storefrontUrl?.trim()) {
    lines.push(`Tautan etalase: ${params.storefrontUrl.trim()}`);
  }
  lines.push("", "Mohon konfirmasi ketersediaan dan cara pembayaran langsungnya. Terima kasih.");

  return lines.join("\n");
}

export function buildMultiItemWhatsAppHref(params: {
  baseHref: string;
  umkmNama: string;
  items: OrderNoteItem[];
  buyerNote?: string;
  storefrontUrl?: string;
}): string {
  if (!params.baseHref.startsWith("https://wa.me/")) {
    return params.baseHref;
  }
  const message = buildMultiItemWhatsAppMessage(params);
  return `${params.baseHref}?text=${encodeURIComponent(message)}`;
}

