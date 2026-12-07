import { calculateOrderEstimate, type OrderNoteItem } from "./whatsapp-order";

export interface WaBagEntry {
  storeSlug: string;
  storeName: string;
  storeContact: string;
  productId: string;
  productName: string;
  harga: number;
  foto: string;
  qty: number;
}

export interface WaStoreGroup {
  storeSlug: string;
  storeName: string;
  storeContact: string;
  items: WaBagEntry[];
  totalItems: number;
  estimatedTotal: number;
}

export const WA_BAG_STORAGE_KEY = "plp:wa-order-bag";
const WA_BAG_EVENT = "plp:wa-bag-changed";
const EMPTY_BAG: WaBagEntry[] = [];

let cachedRaw: string | null = null;
let cachedSnapshot: WaBagEntry[] = EMPTY_BAG;

export function parseWaBagJson(raw: string | null): WaBagEntry[] {
  if (!raw) return EMPTY_BAG;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_BAG;
    return parsed
      .filter(
        (x): x is WaBagEntry =>
          Boolean(x) &&
          typeof x.storeSlug === "string" &&
          typeof x.productId === "string" &&
          typeof x.productName === "string" &&
          Number.isFinite(Number(x.harga)) &&
          Number.isFinite(Number(x.qty)) &&
          Number(x.qty) > 0
      )
      .map((x) => ({
        storeSlug: x.storeSlug,
        storeName: String(x.storeName || x.storeSlug),
        storeContact: String(x.storeContact || ""),
        productId: x.productId,
        productName: x.productName,
        harga: Math.max(0, Number(x.harga) || 0),
        foto: String(x.foto || "/images/hero-umkm-kopi.jpg"),
        qty: Math.min(99, Math.max(1, Math.floor(Number(x.qty)))),
      }));
  } catch {
    return EMPTY_BAG;
  }
}

function readBag(): WaBagEntry[] {
  if (typeof window === "undefined") return EMPTY_BAG;
  try {
    const raw = window.localStorage.getItem(WA_BAG_STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    cachedSnapshot = parseWaBagJson(raw);
    return cachedSnapshot;
  } catch {
    return EMPTY_BAG;
  }
}

function writeBag(next: WaBagEntry[]) {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedSnapshot = next;
  if (typeof window === "undefined") return;
  try {
    if (next.length === 0) {
      window.localStorage.removeItem(WA_BAG_STORAGE_KEY);
      cachedRaw = null;
      cachedSnapshot = EMPTY_BAG;
    } else {
      window.localStorage.setItem(WA_BAG_STORAGE_KEY, serialized);
    }
    window.dispatchEvent(new Event(WA_BAG_EVENT));
  } catch {
    // Abaikan jika storage penuh atau diblokir
  }
}

export function subscribeWaBag(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(WA_BAG_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(WA_BAG_EVENT, callback);
  };
}

export function getWaBagSnapshot(): WaBagEntry[] {
  return readBag();
}

export function getServerWaBagSnapshot(): WaBagEntry[] {
  return EMPTY_BAG;
}

export function applyBagDelta(
  current: WaBagEntry[],
  item: Omit<WaBagEntry, "qty">,
  delta = 1
): WaBagEntry[] {
  const idx = current.findIndex(
    (x) => x.storeSlug === item.storeSlug && x.productId === item.productId
  );
  if (idx < 0) {
    if (delta <= 0) return current;
    return [...current, { ...item, qty: Math.min(99, Math.max(1, Math.floor(delta))) }];
  }
  const nextQty = Math.min(99, current[idx].qty + Math.floor(delta));
  if (nextQty <= 0) {
    return current.filter((_, i) => i !== idx);
  }
  return current.map((x, i) => (i === idx ? { ...item, qty: nextQty } : x));
}

export function addWaBagItem(item: Omit<WaBagEntry, "qty">, delta = 1) {
  writeBag(applyBagDelta(readBag(), item, delta));
}

export function setWaBagItemQty(storeSlug: string, productId: string, qty: number) {
  const current = readBag();
  const safeQty = Math.min(99, Math.floor(qty));
  const next =
    safeQty <= 0
      ? current.filter((x) => !(x.storeSlug === storeSlug && x.productId === productId))
      : current.map((x) =>
          x.storeSlug === storeSlug && x.productId === productId ? { ...x, qty: safeQty } : x
        );
  writeBag(next);
}

export function clearWaBagStore(storeSlug: string) {
  writeBag(readBag().filter((x) => x.storeSlug !== storeSlug));
}

export function clearWaBagAll() {
  writeBag([]);
}

export function groupWaBagByStore(entries: WaBagEntry[]): WaStoreGroup[] {
  const bySlug = new Map<string, WaBagEntry[]>();
  for (const item of entries) {
    const list = bySlug.get(item.storeSlug) || [];
    list.push(item);
    bySlug.set(item.storeSlug, list);
  }

  const groups: WaStoreGroup[] = [];
  for (const [storeSlug, items] of bySlug.entries()) {
    const first = items[0];
    const orderItems: OrderNoteItem[] = items.map((i) => ({
      id: i.productId,
      nama: i.productName,
      harga: i.harga,
      qty: i.qty,
    }));
    const summary = calculateOrderEstimate(orderItems);
    groups.push({
      storeSlug,
      storeName: first.storeName,
      storeContact: first.storeContact,
      items,
      totalItems: summary.totalItems,
      estimatedTotal: summary.estimatedTotal,
    });
  }
  return groups;
}

