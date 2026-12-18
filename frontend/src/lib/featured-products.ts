import type { ApiUmkm } from "@/lib/api-client";
import type { WaBagEntry } from "@/lib/wa-bag-store";

export type WeeklyGroup = "semua" | "kuliner" | "minuman" | "kriya";

export interface FeaturedProductPick {
  id: string;
  nama: string;
  harga: number;
  foto: string;
  umkmNama: string;
  umkmSlug: string;
  lokasiNama: string;
  kategoriNama: string;
  kategoriSlug: string;
  kontak: string;
  group: WeeklyGroup;
}

export const DEFAULT_DISTRICT_FALLBACK = "Kota Semarang";

export const PRIORITY_SLUGS = [
  "kopi-roti-senja",
  "lumpia-bu-tini",
  "teh-melati-nira",
  "jamu-rempah-sekar",
  "kue-pasar-mbak-yuni",
  "bandeng-presto-slamet",
  "keramik-tanah-ungaran",
  "kulit-jahit-pandean",
];

export function classifyGroup(slug: string): WeeklyGroup {
  if (slug === "minuman-kopi") return "minuman";
  if (slug === "kuliner") return "kuliner";
  if (slug === "kriya-kerajinan" || slug === "fashion-wastra") return "kriya";
  return "kuliner";
}

export function collectWeeklyProducts(umkms: ApiUmkm[]): FeaturedProductPick[] {
  const picks: FeaturedProductPick[] = [];
  const usedStoreIds = new Set<string>();

  const ordered = [
    ...PRIORITY_SLUGS.map((slug) => umkms.find((u) => u.slug === slug)).filter(
      (u): u is ApiUmkm => Boolean(u)
    ),
    ...umkms,
  ];

  for (const u of ordered) {
    if (usedStoreIds.has(u.id)) continue;
    const prod = (u.produk || []).find((p) => p.tersedia && p.harga > 0);
    if (!prod) continue;
    usedStoreIds.add(u.id);
    const katSlug = u.kategori?.slug || "";
    const rawDistrict = u.lokasi?.nama?.trim();
    picks.push({
      id: prod.id,
      nama: prod.nama,
      harga: prod.harga,
      foto: prod.foto || u.fotoSampul,
      umkmNama: u.namaUsaha,
      umkmSlug: u.slug,
      lokasiNama: rawDistrict || DEFAULT_DISTRICT_FALLBACK,
      kategoriNama: u.kategori?.nama || "UMKM Lokal",
      kategoriSlug: katSlug,
      kontak: u.kontak,
      group: classifyGroup(katSlug),
    });
  }

  return picks;
}

export function extractProductDistricts(picks: FeaturedProductPick[]): string[] {
  const unique = new Set<string>();
  for (const pick of picks) {
    if (pick.lokasiNama) {
      unique.add(pick.lokasiNama);
    }
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b, "id"));
}

export function filterWeeklyProducts(
  picks: FeaturedProductPick[],
  group: WeeklyGroup,
  district: string,
  limit = 8,
  query = ""
): FeaturedProductPick[] {
  const dist = district.trim();
  const q = query.trim().toLowerCase();
  const matched = picks.filter((pick) => {
    if (group !== "semua" && pick.group !== group) return false;
    if (dist && pick.lokasiNama !== dist) return false;
    if (q) {
      const haystack = `${pick.nama} ${pick.umkmNama} ${pick.kategoriNama} ${pick.lokasiNama}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
  return limit > 0 ? matched.slice(0, limit) : matched;
}

export function toWaBagInput(pick: FeaturedProductPick): Omit<WaBagEntry, "qty"> {
  return {
    storeSlug: pick.umkmSlug,
    storeName: pick.umkmNama,
    storeContact: pick.kontak,
    productId: pick.id,
    productName: pick.nama,
    harga: pick.harga,
    foto: pick.foto,
  };
}

