import { resolveShowcaseEndpoint } from "./showcase-fallback";

export function resolveApiBaseUrl(
  env: Record<string, string | undefined> = process.env
): string {
  const internal = env.BACKEND_INTERNAL_URL?.trim();
  if (internal) {
    const clean = internal.replace(/\/+$/, "");
    return clean.endsWith("/api/v1") ? clean : `${clean}/api/v1`;
  }
  const pub = env.NEXT_PUBLIC_API_URL?.trim();
  if (pub) {
    return pub.replace(/\/+$/, "");
  }
  return "http://localhost:8080/api/v1";
}

export function extractApiErrorMessage(payload: unknown, fallbackStatus: number): string {
  if (payload && typeof payload === "object") {
    const obj = payload as { error?: { message?: unknown }; message?: unknown };
    if (typeof obj.error?.message === "string" && obj.error.message.trim()) {
      return obj.error.message;
    }
    if (typeof obj.message === "string" && obj.message.trim()) {
      return obj.message;
    }
  }
  return `HTTP Error ${fallbackStatus}`;
}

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
  temaEtalase?: string;
  statusVerifikasi: "MENUNGGU" | "TERVERIFIKASI" | "DITOLAK";
  catatanAdmin: string | null;
  jumlahKunjungan: number;
  produkCount?: number;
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
  layanan?: ApiLayananKreator[];
}

export interface ApiWorkspaceContract {
  role: "UMKM" | "KREATOR" | "ADMIN";
  mode: "PEMBELI" | "PENJUAL" | "KURATOR";
  homePath: "/umkm" | "/kreator" | "/admin";
  verified: boolean;
}

export interface ApiLayananKreator {
  id: string;
  kreatorId: string;
  judul: string;
  deskripsi: string;
  deliverables: string;
  harga: number;
  estimasiHari: number;
  jumlahRevisi: number;
  aktif: boolean;
  dibuatPada?: string;
  kreator?: ApiKreator;
}

export interface ApiPenawaranJasa {
  id: string;
  permintaanId: string;
  kreatorId: string;
  hargaTawaran: number;
  estimasiHari: number;
  pesanProposal: string;
  status: "MENUNGGU" | "DITERIMA" | "DITOLAK";
  dibuatPada: string;
  kreator?: ApiKreator;
  permintaan?: ApiPermintaanJasa;
}

export interface ApiOpenBriefForKreator extends ApiPermintaanJasa {
  sudahMenawar: boolean;
  statusPenawaran?: string;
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
  tipe?: "BRIEF" | "PAKET_LANGSUNG" | string;
  layananId?: string | null;
  kategoriJasa: string;
  deskripsi: string;
  anggaranMaks: number;
  tenggatHari: number;
  status: string;
  kreatorTerpilihId: string | null;
  dibuatPada: string;
  layanan?: ApiLayananKreator;
  kreatorTerpilih?: ApiKreator;
  umkm?: ApiUmkm;
  historiKerja?: ApiHistoriKerja[];
  penawaran?: ApiPenawaranJasa[];
  jumlahPenawaran?: number;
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
  statusHasil?: "SESUAI_HARAPAN" | "TERLAMBAT" | "KUALITAS_KURANG" | "BATAL" | null;
  ratingHasil?: number | null;
  catatanEvaluasi?: string | null;
  dievaluasiPada?: string | null;
  waktu: string;
  historiKerja?: ApiHistoriKerja | null;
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
  totalUmkmTerverifikasi?: number;
  totalUmkmMenunggu?: number;
  totalKreatorTerverifikasi?: number;
  totalPaketJasa?: number;
  totalBrief?: number;
  totalBriefTerpenuhi?: number;
  totalKolaborasiSelesai?: number;
  rataRataRating?: number;
  // Backward-compatible optional aliases during migration
  totalUmkmVerified: number;
  totalUmkmPending: number;
  totalKreatorVerified: number;
  totalBriefs: number;
  fulfilledBriefs: number;
  totalDecisions: number;
  adheredDecisions: number;
  totalEstimasiStok: number;
  visitChannels?: {
    qr: number;
    direktori: number;
    tautan: number;
  };
  collaborationStats?: {
    totalRecorded: number;
    completed: number;
    cancelled: number;
    avgRating: number;
  };
  supplierOutcomes?: {
    evaluated: number;
    sesuaiHarapan: number;
    avgRating: number;
  };
  sawWeightProfile?: {
    kreatorSamples: number;
    supplierSamples: number;
    kreator: Record<string, number>;
    supplier: Record<string, number>;
  };
  umkms: ApiUmkm[];
  kreators: ApiKreator[];
}

export interface ApiUmkmDashboard {
  umkm?: ApiUmkm;
  ringkasan?: {
    briefTerbuka: number;
    pesananBerjalan: number;
    pesananSelesai: number;
  };
  pesananTerbaru?: ApiPermintaanJasa[];
  // Backward-compatible optional aliases during migration
  productCount: number;
  supplierCount: number;
  decisionCount?: number;
  visitChannels?: {
    qr: number;
    direktori: number;
    tautan: number;
  };
  activeBriefs: ApiPermintaanJasa[];
  recentLogs: ApiLogKeputusan[];
}

export interface ApiKreatorPublicDetail {
  kreator: ApiKreator;
  totalSelesai: number;
  totalUlasan: number;
  ulasan: Array<ApiHistoriKerja & { umkm?: { id: string; namaUsaha: string; lokasiId: string } }>;
}

export interface ApiOpportunityRadarItem {
  lokasiId: string;
  lokasiNama: string;
  kategoriJasa: string;
  jumlahBrief: number;
  kreatorAktif: number;
}

export interface ApiKreatorDashboard {
  kreator?: ApiKreator;
  activeBriefs: ApiPermintaanJasa[];
  history: ApiHistoriKerja[];
  opportunityRadar?: ApiOpportunityRadarItem[];
}

export interface ApiAdminDashboard {
  umkms: ApiUmkm[];
  kreators: ApiKreator[];
  produk: ApiProduk[];
  kategoris: ApiKategori[];
  lokasis: ApiLokasi[];
}

export interface ApiMeResponse extends ApiPenggunaSummary {
  workspace?: ApiWorkspaceContract;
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
  const url = `${resolveApiBaseUrl()}${path}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(customHeaders as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...restOptions,
      headers,
      cache: "no-store",
      signal: restOptions.signal ?? AbortSignal.timeout(8000),
    });
  } catch (networkErr) {
    // Only use showcase fallback on network/connection failure when Go backend :8080 is offline
    let parsedBody: Record<string, unknown> | null = null;
    if (typeof restOptions.body === "string") {
      try {
        parsedBody = JSON.parse(restOptions.body) as Record<string, unknown>;
      } catch {
        parsedBody = null;
      }
    }
    const fallback = resolveShowcaseEndpoint(
      restOptions.method || "GET",
      path,
      parsedBody,
      token
    );
    if (fallback) {
      if (fallback.status >= 400) {
        throw new Error(fallback.error || `HTTP Error ${fallback.status}`);
      }
      return fallback.data as T;
    }
    throw networkErr;
  }

  if (!res.ok) {
    let payload: unknown = null;
    try {
      payload = await res.json();
    } catch {
      // fallback
    }
    throw new Error(extractApiErrorMessage(payload, res.status));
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

export async function getJasaCatalog(
  params: { q?: string; kategori?: string; lokasi?: string; maxHarga?: string | number } = {}
) {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.kategori) query.set("kategori", params.kategori);
  if (params.lokasi) query.set("lokasi", params.lokasi);
  if (params.maxHarga) query.set("maxHarga", String(params.maxHarga));
  const qStr = query.toString();
  return apiFetch<ApiLayananKreator[]>(`/jasa${qStr ? `?${qStr}` : ""}`);
}

export async function getKreatorPublicDetail(id: string) {
  return apiFetch<ApiKreatorPublicDetail>(`/jasa/kreator/${encodeURIComponent(id)}`);
}

export async function getKreatorList(params: { kategori?: string; lokasi?: string } = {}) {
  const query = new URLSearchParams();
  if (params.kategori) query.set("kategori", params.kategori);
  if (params.lokasi) query.set("lokasi", params.lokasi);
  const qStr = query.toString();
  return apiFetch<ApiKreator[]>(`/jasa/kreator${qStr ? `?${qStr}` : ""}`);
}

export async function getUmkmPermintaanList(token: string) {
  return apiFetch<ApiPermintaanJasa[]>("/umkm/permintaan-jasa", { token });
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

export async function getOpenBriefsForKreator(token: string) {
  return apiFetch<ApiOpenBriefForKreator[]>("/kreator/brief-terbuka", { token });
}

export async function getKreatorLayanan(token: string) {
  return apiFetch<ApiLayananKreator[]>("/kreator/layanan", { token });
}

export async function getBriefPenawaran(briefId: string, token: string) {
  return apiFetch<ApiPenawaranJasa[]>(
    `/umkm/permintaan-jasa/${encodeURIComponent(briefId)}/penawaran`,
    { token }
  );
}

export async function getAdminDashboard(token: string) {
  return apiFetch<ApiAdminDashboard>("/admin/dashboard", { token });
}

export async function getMe(token: string) {
  return apiFetch<ApiMeResponse>("/auth/me", { token });
}
