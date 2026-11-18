const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data: T;
  meta?: unknown;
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
    cache: "no-store", // Selalu fetch data terkini dari backend Go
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

// Master & Public Fetchers
export async function getPublicKategori(untuk?: string) {
  const query = untuk ? `?untuk=${encodeURIComponent(untuk)}` : "";
  return apiFetch<any[]>(`/master/kategori${query}`);
}

export async function getPublicLokasi() {
  return apiFetch<any[]>("/master/lokasi");
}

export async function getEtalaseList(params: { q?: string; kategori?: string; lokasi?: string } = {}) {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.kategori) query.set("kategori", params.kategori);
  if (params.lokasi) query.set("lokasi", params.lokasi);
  const qStr = query.toString();
  return apiFetch<any[]>(`/etalase${qStr ? `?${qStr}` : ""}`);
}

export async function getEtalaseDetail(slug: string) {
  return apiFetch<any>(`/etalase/${encodeURIComponent(slug)}`);
}

export async function getDampakStats() {
  return apiFetch<any>("/dampak");
}

export async function getKreatorList(params: { kategori?: string; lokasi?: string } = {}) {
  const query = new URLSearchParams();
  if (params.kategori) query.set("kategori", params.kategori);
  if (params.lokasi) query.set("lokasi", params.lokasi);
  const qStr = query.toString();
  return apiFetch<any[]>(`/kreator/list${qStr ? `?${qStr}` : ""}`);
}

// Protected Fetchers
export async function getUmkmDashboard(token: string) {
  return apiFetch<any>("/umkm/dashboard", { token });
}

export async function getUmkmProduk(token: string) {
  return apiFetch<any[]>("/umkm/produk", { token });
}

export async function getUmkmSuppliers(token: string) {
  return apiFetch<any[]>("/umkm/supplier", { token });
}

export async function getUmkmStok(token: string) {
  return apiFetch<any[]>("/umkm/stok", { token });
}

export async function getUmkmRiwayat(token: string) {
  return apiFetch<any[]>("/umkm/riwayat", { token });
}

export async function getPermintaanDetail(id: string, token: string) {
  return apiFetch<any>(`/umkm/permintaan-jasa/${encodeURIComponent(id)}`, { token });
}

export async function getKreatorDashboard(token: string) {
  return apiFetch<any>("/kreator/dashboard", { token });
}

export async function getAdminDashboard(token: string) {
  return apiFetch<any>("/admin/dashboard", { token });
}

export async function getMe(token: string) {
  return apiFetch<any>("/auth/me", { token });
}
