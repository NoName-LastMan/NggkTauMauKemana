const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data: T;
  meta?: unknown;
}

export interface ApiPenggunaSummary {
  id: string;
  nama: string;
  email: string;
  peran: "UMKM" | "KREATOR" | "ADMIN";
}

export interface ApiKategori {
  id: string;
  nama: string;
  slug: string;
  untuk: "UMKM" | "KREATOR";
  terpakaiCount?: number;
}

export interface ApiLokasi {
  id: string;
  nama: string;
  kota: string;
  terpakaiCount?: number;
}

export interface ApiProduk {
  id: string;
  umkmId: string;
  nama: string;
  harga: number;
  deskripsi: string;
  foto: string;
  tersedia: boolean;
  dibuatPada?: string;
  umkm?: {
    id?: string;
    namaUsaha: string;
    slug: string;
    statusVerifikasi: "MENUNGGU" | "TERVERIFIKASI" | "DITOLAK";
  };
}

export interface ApiUmkm {
  id: string;
  penggunaId: string;
  slug: string;
  namaUsaha: string;
  deskripsi: string;
  kategoriId: string;
  lokasiId: string;
  alamatLengkap: string;
  jamBuka: string;
  kontak: string;
  fotoSampul: string;
  statusVerifikasi: "MENUNGGU" | "TERVERIFIKASI" | "DITOLAK";
  catatanAdmin: string | null;
  jumlahKunjungan: number;
  produkAktifCount?: number;
  pengguna?: ApiPenggunaSummary;
  kategori?: ApiKategori;
  lokasi?: ApiLokasi;
  produk?: ApiProduk[];
}

export interface ApiPortofolio {
  id: string;
  kreatorId: string;
  judul: string;
  ringkasan: string;
  gambar: string;
  tahun: number;
}

export interface ApiKreator {
  id: string;
  penggunaId: string;
  namaStudio: string;
  bio: string;
  kategoriId: string;
  lokasiId: string;
  hargaMulai: number;
  estimasiHari: number;
  kapasitasTersedia: boolean;
  ratingHistori: number;
  kontak: string;
  statusVerifikasi: "MENUNGGU" | "TERVERIFIKASI" | "DITOLAK";
  catatanAdmin: string | null;
  pengguna?: ApiPenggunaSummary;
  kategori?: ApiKategori;
  lokasi?: ApiLokasi;
  portofolio?: ApiPortofolio[];
}

export interface ApiHistoriKerja {
  id: string;
  permintaanId: string;
  umkmId: string;
  kreatorId: string;
  selesai: boolean;
  rating: number;
  catatan: string | null;
  dicatatPada: string;
}

export interface ApiPermintaanJasa {
  id: string;
  umkmId: string;
  kategoriJasa: string;
  deskripsi: string;
  anggaranMaks: number;
  tenggatHari: number;
  status: string;
  kreatorTerpilihId: string | null;
  dibuatPada: string;
  kreatorTerpilih?: ApiKreator;
  umkm?: ApiUmkm;
  historiKerja?: ApiHistoriKerja[];
}

export interface ApiSupplier {
  id: string;
  umkmId: string;
  nama: string;
  bahanUtama: string;
  hargaPerUnit: number;
  kualitasSkor: number;
  waktuKirimHari: number;
  tersedia: boolean;
  kontak: string;
}

export interface ApiEstimasiStok {
  id: string;
  umkmId: string;
  namaProduk: string;
  rerataPenjualan: number;
  faktorPenyesuaian: number;
  stokSaatIni: number;
  perkiraanPermintaan: number;
  opsiDipilih: string;
  dibuatPada: string;
}

export interface ApiLogKeputusan {
  id: string;
  penggunaId: string;
  masalahId: string;
  jenis: "KREATOR" | "SUPPLIER";
  ringkasanMasukan: unknown;
  bobotDipakai: unknown;
  rekomendasiSistem: string;
  pilihanAkhir: string;
  berbedaDariSaran: boolean;
  alasan: string | null;
  waktu: string;
  masalah?: {
    id: string;
    judul: string;
    referensiId: string | null;
    hasil?: {
      peringkatJson: unknown;
    };
  };
}

export interface ApiDampakStats {
  totalUmkmVerified: number;
  totalUmkmPending: number;
  totalKreatorVerified: number;
  totalBriefs: number;
  fulfilledBriefs: number;
  totalDecisions: number;
  adheredDecisions: number;
  totalEstimasiStok: number;
  umkms: ApiUmkm[];
  kreators: ApiKreator[];
}

export interface ApiUmkmDashboard {
  umkm?: ApiUmkm;
  productCount: number;
  supplierCount: number;
  decisionCount?: number;
  activeBriefs: ApiPermintaanJasa[];
  recentLogs: ApiLogKeputusan[];
}

export interface ApiKreatorDashboard {
  kreator?: ApiKreator;
  activeBriefs: ApiPermintaanJasa[];
  history: ApiHistoriKerja[];
}

export interface ApiAdminDashboard {
  umkms: ApiUmkm[];
  kreators: ApiKreator[];
  produk: ApiProduk[];
  kategoris: ApiKategori[];
  lokasis: ApiLokasi[];
}

export interface ApiMeResponse extends ApiPenggunaSummary {
  umkm?: ApiUmkm | null;
  kreator?: ApiKreator | null;
  admin?: { id: string; penggunaId: string; jabatan: string } | null;
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, headers: customHeaders, ...restOptions } = options;
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${path}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(customHeaders as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...restOptions,
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    let errorMsg = `HTTP Error ${res.status}`;
    try {
      const errJson = await res.json();
      if (errJson?.error?.message) {
        errorMsg = errJson.error.message;
      } else if (errJson?.message) {
        errorMsg = errJson.message;
      }
    } catch {
      // fallback
    }
    throw new Error(errorMsg);
  }

  const json = (await res.json()) as ApiResponse<T>;
  return json.data;
}

export async function getPublicKategori(untuk?: string) {
  const query = untuk ? `?untuk=${encodeURIComponent(untuk)}` : "";
  return apiFetch<ApiKategori[]>(`/master/kategori${query}`);
}

export async function getPublicLokasi() {
  return apiFetch<ApiLokasi[]>("/master/lokasi");
}

export async function getEtalaseList(
  params: { q?: string; kategori?: string; lokasi?: string } = {}
) {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.kategori) query.set("kategori", params.kategori);
  if (params.lokasi) query.set("lokasi", params.lokasi);
  const qStr = query.toString();
  return apiFetch<ApiUmkm[]>(`/etalase${qStr ? `?${qStr}` : ""}`);
}

export async function getEtalaseDetail(slug: string) {
  return apiFetch<ApiUmkm>(`/etalase/${encodeURIComponent(slug)}`);
}

export async function getDampakStats() {
  return apiFetch<ApiDampakStats>("/dampak");
}

export async function getKreatorList(params: { kategori?: string; lokasi?: string } = {}) {
  const query = new URLSearchParams();
  if (params.kategori) query.set("kategori", params.kategori);
  if (params.lokasi) query.set("lokasi", params.lokasi);
  const qStr = query.toString();
  return apiFetch<ApiKreator[]>(`/kreator/list${qStr ? `?${qStr}` : ""}`);
}

export async function getUmkmDashboard(token: string) {
  return apiFetch<ApiUmkmDashboard>("/umkm/dashboard", { token });
}

export async function getUmkmProduk(token: string) {
  return apiFetch<ApiProduk[]>("/umkm/produk", { token });
}

export async function getUmkmSuppliers(token: string) {
  return apiFetch<ApiSupplier[]>("/umkm/supplier", { token });
}

export async function getUmkmStok(token: string) {
  return apiFetch<ApiEstimasiStok[]>("/umkm/stok", { token });
}

export async function getUmkmRiwayat(token: string) {
  return apiFetch<ApiLogKeputusan[]>("/umkm/riwayat", { token });
}

export async function getPermintaanDetail(id: string, token: string) {
  return apiFetch<ApiPermintaanJasa>(`/umkm/permintaan-jasa/${encodeURIComponent(id)}`, { token });
}

export async function getKreatorDashboard(token: string) {
  return apiFetch<ApiKreatorDashboard>("/kreator/dashboard", { token });
}

export async function getAdminDashboard(token: string) {
  return apiFetch<ApiAdminDashboard>("/admin/dashboard", { token });
}

export async function getMe(token: string) {
  return apiFetch<ApiMeResponse>("/auth/me", { token });
}
