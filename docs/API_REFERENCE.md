# Referensi REST API & Batas Arsitektur — Pasar Lokal Pintar

Dokumen ini adalah **kontrak tunggal (Single Source of Truth)** antara **Frontend (Next.js 16)** dan **Backend REST API (Go Fiber v2 + GORM)** di **Pasar Lokal Pintar**.

- **Base URL Backend Langsung:** `http://localhost:8080`
- **Base URL via Frontend Proxy:** `/api/v1/*` (diteruskan oleh `frontend/src/app/api/[...path]/route.ts` ke `BACKEND_INTERNAL_URL`, default `http://localhost:8080`)
- **Total Endpoint:** **40 endpoint** (2 infrastruktur + 38 endpoint bisnis `/api/v1/*`)
- **Sumber Kebenaran Kode:** [backend/main.go](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/backend/main.go) & [backend/routes/routes.go](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/backend/routes/routes.go)

---

## 1. Pembagian Tanggung Jawab Frontend vs Backend (*Strict Decoupling*)

```mermaid
flowchart LR
    subgraph FE["Frontend — Next.js 16 (Port 3000)"]
        UI["27 Rute App Router\n(Publik, /umkm/*, /kreator/*, /admin)"]
        SAW["Mesin Keputusan Sisi Klien\n(Explainable SAW, Readiness Quiz,\nMoU 1-Halaman, Ekspor CSV)"]
        PX["API Proxy Route\n(/api/[...path] & rewrite /uploads/*)"]
        UI --> SAW
        UI --> PX
    end

    subgraph BE["Backend — Go Fiber v2 (Port 8080)"]
        MW["Middleware Keamanan\n(JWT HS256, RBAC, RequireVerified,\nRate Limiter, Security Headers)"]
        CTRL["7 Grup Controller\n(Auth, Master/Dampak, Jasa Publik,\nUpload, UMKM, Kreator, Admin)"]
        MW --> CTRL
    end

    subgraph DB["Database — PostgreSQL (11 Tabel)"]
        PG[("Pengguna, Umkm, Kreator, Admin,\nKategori, Lokasi, Portofolio,\nLayananKreator, PermintaanJasa,\nPenawaranJasa, HistoriKerja")]
    end

    PX -->|"HTTP JSON + Cookie plp_token"| MW
    CTRL -->|"GORM Connection Pool"| PG
```

| Lapisan | Tanggung Jawab Eksklusif | Yang **TIDAK** Boleh Dilakukan |
| :--- | :--- | :--- |
| **Frontend (`frontend/`)** | Rendering halaman publik & workspace, navigasi peran, perhitungan *Explainable SAW* & *Readiness Quiz* di memori, kompresi gambar sebelum upload, format draf WhatsApp + MoU 1-halaman, ekspor CSV, serta proxy `/api/*` & `/uploads/*`. | **Tidak pernah** mengakses PostgreSQL atau Prisma Client secara langsung; tidak menentukan otorisasi permanen tanpa verifikasi backend. |
| **Backend (`backend/`)** | Autentikasi JWT HS256 (`plp_token`), enkripsi bcrypt, kontrol akses RBAC (`UMKM`, `KREATOR`, `ADMIN`), gerbang `RequireVerified`, rate-limiting per IP, validasi magic-bytes upload (`/uploads`), transaksi database & mesin status order, serta kalkulasi ulang `ratingHistori`. | **Tidak** merender HTML/UI dan tidak menyimpan logika tampilan frontend. |
| **Prisma (`prisma/`)** | Definisi skema 11 tabel PostgreSQL (`schema.prisma`) dan seeder data awal (`seed.ts`). | **Tidak** dipakai sebagai runtime query layer oleh Next.js. |

---

## 2. Konvensi Global API

### 2.1 Autentikasi & Sesi
- **Cookie `HttpOnly`:** `plp_token` (`Path=/`, `SameSite=Lax`, `MaxAge=604800` / 7 hari, `Secure` aktif di HTTPS atau `APP_ENV=production` / `COOKIE_SECURE=true`).
- **Header Alternatif:** `Authorization: Bearer <jwt_token>` (digunakan oleh Server Component Next.js saat memanggil backend secara server-to-server).
- **Middleware Proteksi:**
  - `AuthRequired()` → wajib JWT valid (`401 UNAUTHORIZED`).
  - `RequireRoles(...)` → wajib peran sesuai (`403 FORBIDDEN`).
  - `RequireVerified()` → khusus `UMKM` & `KREATOR`, wajib `statusVerifikasi == "TERVERIFIKASI"` (`403 ACCOUNT_NOT_VERIFIED`).

### 2.2 Format Standar Respons (JSend)
**Sukses:**
```json
{
  "success": true,
  "message": "Pesan ringkas berbahasa Indonesia.",
  "data": {}
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Penjelasan error berbahasa Indonesia."
  }
}
```

**Kode Status & Error Umum:**
- `400` (`INVALID_BODY`, `VALIDATION_ERROR`, `INVALID_STATE`, `INVALID_TARGET`, `INVALID_TYPE`, `HAS_RELATION`, `MISSING_FILE`, `FILE_TOO_LARGE`, `INVALID_FILE_TYPE`)
- `401` (`UNAUTHORIZED`, `AUTH_FAILED`)
- `403` (`FORBIDDEN`, `ACCOUNT_NOT_VERIFIED`)
- `404` (`NOT_FOUND`)
- `409` (`EMAIL_EXISTS`, `BRIEF_LOCKED`, `BRIEF_CLOSED`, `DUPLICATE_OFFER`, `ALREADY_RECORDED`, `CONFLICT`)
- `429` (`RATE_LIMITED`)
- `500` (`DB_ERROR`, `TOKEN_ERROR`, `HASH_ERROR`, `STORAGE_ERROR`)

### 2.3 Mesin Status `PermintaanJasa`
1. **Alur `BRIEF` (Bursa Terbuka):**
   - `POST /umkm/permintaan-jasa` (tanpa `layananId`) → `MENINJAU`
   - Kreator menawar via `POST /kreator/penawaran` → `PenawaranJasa.status = MENUNGGU`
   - UMKM membatalkan saat masih `MENINJAU` via `PATCH /umkm/permintaan-jasa/:id/batal` → `BATAL` (semua penawaran jadi `DITOLAK`)
   - UMKM memilih penawaran via `POST /umkm/permintaan-jasa/:id/terima-penawaran` → `DIPILIH`
   - Kreator menanggapi via `PATCH /kreator/permintaan/:id/tanggapan`:
     - `aksi: "TERIMA"` → `DIKERJAKAN` (terkunci; permintaan ulang mengembalikan `409 BRIEF_LOCKED`)
     - `aksi: "TOLAK"` → kembali `MENINJAU`, `kreatorTerpilihId = null`, penawaran kreator ini `DITOLAK`, penawaran lain dikembalikan ke `MENUNGGU`
   - UMKM menutup proyek via `PATCH /umkm/permintaan-jasa` → `SELESAI` (atau `BATAL`) + membuat `HistoriKerja` + menghitung ulang `Kreator.ratingHistori`.
2. **Alur `PAKET_LANGSUNG` (Pesan Paket Jasa Langsung):**
   - `POST /umkm/permintaan-jasa` (dengan `layananId`) → langsung `DIPILIH` (tidak pernah muncul di `/kreator/brief-terbuka`)
   - Kreator menanggapi via `PATCH /kreator/permintaan/:id/tanggapan`:
     - `aksi: "TERIMA"` → `DIKERJAKAN`
     - `aksi: "TOLAK"` → langsung `BATAL` (tidak bocor ke bursa brief terbuka)
   - UMKM menutup proyek via `PATCH /umkm/permintaan-jasa` → `SELESAI` / `BATAL` + `HistoriKerja`.

---

## 3. Daftar Lengkap Endpoint

### Grup 0: Infrastruktur & Media Statis (2 Endpoint)

| Method | Path | Akses | Deskripsi & Respons |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Publik | Cek kesehatan server Go & koneksi PostgreSQL (`200` `healthy`, `503` `degraded`). |
| `GET` | `/uploads/:filename` | Publik | Menyajikan berkas gambar hasil upload dari `./uploads` (di-proxy Next.js via `next.config.ts`). |

---

### Grup 1: Autentikasi & Verifikasi (`/api/v1/auth` — 5 Endpoint)

| Method | Path | Akses & Limit | Request Body / Params | Response `data` & Catatan | Dipakai di Frontend |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Publik · `20/menit` | `{ email, password }` | `{ token, workspace: { role, mode, homePath, verified }, user }` + set cookie `plp_token`. | `/masuk` (`AuthClient`) |
| `POST` | `/api/v1/auth/register` | Publik · `10/menit` | `{ nama, email, password (min 8), peran ("UMKM"\|"KREATOR"), namaUsahaAtauStudio, kategori (id), area (lokasiId), kontak }` | `201`: `{ token, workspace, user }` + buat profil `Umkm`/`Kreator` berstatus `MENUNGGU`. | `/daftar` (`AuthClient`) |
| `POST` | `/api/v1/auth/logout` | Publik | *(kosong)* | `200`: menghapus cookie `plp_token`. | `Navbar`, `WorkspaceShell` |
| `GET` | `/api/v1/auth/me` | `AuthRequired` | *(kosong)* | `{ id, nama, email, peran, workspace, umkm, kreator, admin }`. | `requireUmkmWorkspace`, `requireKreatorWorkspace`, `/menunggu-verifikasi`, `/jasa/[id]` |
| `POST` | `/api/v1/auth/ajukan-ulang` | `AuthRequired` · `UMKM \| KREATOR` | `{ namaUsahaAtauStudio?, deskripsi?, kontak? }` | Hanya jika status saat ini `DITOLAK`. Mengubah status kembali ke `MENUNGGU` dan menghapus `catatanAdmin`. | `/menunggu-verifikasi` (`VerificationOnboardingClient`) |

---

### Grup 2: Master Data & Dampak SDG 8 (Publik — 3 Endpoint)

| Method | Path | Akses | Query Params | Response `data` | Dipakai di Frontend |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/master/kategori` | Publik | `untuk` (`UMKM` \| `KREATOR`, opsional) | `Kategori[]` diurutkan `nama ASC`. | `/`, `/jasa`, `/daftar`, `/umkm/brief/baru`, `/umkm/profil`, `/kreator/profil` |
| `GET` | `/api/v1/master/lokasi` | Publik | *(tidak ada)* | `Lokasi[]` diurutkan `nama ASC`. | `/`, `/jasa`, `/dampak`, `/daftar`, `/umkm/profil`, `/kreator/profil` |
| `GET` | `/api/v1/dampak` | Publik | *(tidak ada)* | `{ totalUmkmTerverifikasi, totalUmkmMenunggu, totalKreatorTerverifikasi, totalPaketJasa, totalBrief, totalBriefTerpenuhi, totalKolaborasiSelesai, rataRataRating, collaborationStats, umkms[], kreators[] }`. | `/`, `/dampak` |

---

### Grup 3: Katalog Jasa & Profil Kreator Publik (`/api/v1/jasa` — 4 Endpoint)

> Dipisahkan total dari namespace penjual `/api/v1/kreator/*` agar batas publik vs workspace penjual tidak kabur.

| Method | Path | Akses | Query / Path Params | Response `data` | Dipakai di Frontend |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/jasa` | Publik | Query: `q`, `kategori` (slug/id), `lokasi` (id), `maxHarga` (int) | `LayananKreator[]` (`aktif=true`, kreator `TERVERIFIKASI`) dengan preload `kreator.kategori`, `kreator.lokasi`, `kreator.portofolio`. | `/`, `/jasa` |
| `GET` | `/api/v1/jasa/kreator` | Publik | Query: `q`, `kategori` (slug), `lokasi` (id), `maxHarga`, `maxHari`, `tersedia` (`true`), `sort` (`rating`\|`termurah`\|`tercepat`\|`terbaru`) | `Kreator[]` terverifikasi dengan preload `kategori`, `lokasi`, `portofolio`, `layanan` aktif. | `/jasa`, pencocokan kreator |
| `GET` | `/api/v1/jasa/kreator/:id` | Publik | Path: `id` (kreatorId) | `{ kreator, totalSelesai, totalUlasan, ulasan[] }`. `404` jika tidak ditemukan/belum terverifikasi. | `/jasa/[id]` |
| `GET` | `/api/v1/jasa/kreator/:id/layanan` | Publik | Path: `id` (kreatorId) | `LayananKreator[]` aktif milik kreator `:id`, urut `harga ASC`. | Publik / integrasi eksternal |

---

### Grup 4: Unggah Media (`/api/v1/upload` — 1 Endpoint)

| Method | Path | Akses & Limit | Request | Response `data` | Dipakai di Frontend |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/upload` | `AuthRequired` · `UMKM \| KREATOR` · `RequireVerified` · `20/menit` | `multipart/form-data`, field `file` (JPEG/PNG/WebP asli dicek *magic bytes*, maks **2 MB**) | `201`: `{ url: "/uploads/upl_xxxx.<ext>", size }`. | `/umkm/profil`, `/kreator/profil` |

---

### Grup 5: Workspace UMKM — 100% Pembeli Jasa (`/api/v1/umkm` — 9 Endpoint)

> Semua endpoint di grup ini wajib `AuthRequired()` + `RequireRoles("UMKM")` + `RequireVerified()`.

| Method | Path | Request Body / Params | Response `data` & Aturan Bisnis | Dipakai di Frontend |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/umkm/dashboard` | *(kosong)* | `{ umkm, ringkasan: { briefTerbuka, pesananBerjalan, pesananSelesai }, pesananTerbaru[] (maks 15) }`. `pesananBerjalan` mencakup `DIPILIH` & `DIKERJAKAN`. | `/umkm` |
| `PATCH` | `/api/v1/umkm/profil` | `{ namaUsaha?, deskripsi?, alamatLengkap?, kontak?, fotoSampul?, kategoriId?, lokasiId? }` | Mengembalikan objek `Umkm` terbaru (`fotoSampul` disanitasi hanya `/images/*` atau `/uploads/*`). | `/umkm/profil` |
| `GET` | `/api/v1/umkm/permintaan-jasa` | *(kosong)* | Array `PermintaanJasa` milik UMKM + `jumlahPenawaran`, preload `layanan`, `kreatorTerpilih.lokasi`, `historiKerja`, `penawaran`. | `/umkm/brief` |
| `POST` | `/api/v1/umkm/permintaan-jasa` | **Mode Paket:** `{ layananId, deskripsi?, kategoriJasa? }`<br>**Mode Brief:** `{ kategoriJasa, deskripsi, anggaranMaks (>0), tenggatHari (>0) }` | `201`: Mode Paket → `tipe: "PAKET_LANGSUNG"`, `status: "DIPILIH"`, `kreatorTerpilihId` otomatis terisi.<br>Mode Brief → `tipe: "BRIEF"`, `status: "MENINJAU"`. | `/jasa/[id]` (Paket), `/umkm/brief/baru` (Brief) |
| `GET` | `/api/v1/umkm/permintaan-jasa/:id` | Path: `id` | Detail 1 `PermintaanJasa` milik UMKM dengan preload `umkm.lokasi`, `layanan`, `kreatorTerpilih.lokasi`, `historiKerja`, `penawaran`. | `/umkm/brief/[id]` |
| `GET` | `/api/v1/umkm/permintaan-jasa/:id/penawaran` | Path: `id` | `PenawaranJasa[]` yang masuk ke brief `:id` dengan preload `kreator.kategori`, `kreator.lokasi`, `kreator.portofolio`. | `/umkm/brief/[id]` (`BriefSawExplorer`) |
| `POST` | `/api/v1/umkm/permintaan-jasa/:id/terima-penawaran` | Path: `id` · Body: `{ penawaranId }` | Transaksi: brief → `DIPILIH`, `kreatorTerpilihId = offer.kreatorId`, penawaran terpilih → `DITERIMA`, lainnya → `DITOLAK`. `409 BRIEF_LOCKED` jika sudah tidak `MENINJAU`. | `/umkm/brief/[id]` |
| `PATCH` | `/api/v1/umkm/permintaan-jasa/:id/batal` | Path: `id` | Transaksi: hanya brief `MENINJAU` tanpa kreator terpilih → `BATAL`, semua penawaran → `DITOLAK`. `409 BRIEF_LOCKED` jika sudah diproses. | `/umkm/brief/[id]` |
| `PATCH` | `/api/v1/umkm/permintaan-jasa` | `{ permintaanId, selesai (bool), rating (1..5 jika selesai), catatan? }` | Transaksi: status → `SELESAI`/`BATAL`, buat `HistoriKerja` (1x per permintaan, ulang → `409 ALREADY_RECORDED`), dan hitung ulang `Kreator.ratingHistori` dari histori selesai. | `/umkm/brief/[id]` |

---

### Grup 6: Workspace Kreator — 100% Penjual Jasa (`/api/v1/kreator` — 12 Endpoint + 2 Alias)

> Semua endpoint di grup ini wajib `AuthRequired()` + `RequireRoles("KREATOR")` + `RequireVerified()`.

| Method | Path | Request Body / Query / Path | Response `data` & Aturan Bisnis | Dipakai di Frontend |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/kreator/dashboard` | *(kosong)* | `{ kreator, activeBriefs[] (preload umkm.lokasi, layanan, penawaran, historiKerja), history[], opportunityRadar[] }`. | `/kreator` |
| `PATCH` / `PUT` | `/api/v1/kreator/profil` | `{ namaStudio?, bio?, kategoriId?, lokasiId?, hargaMulai?, estimasiHari?, kapasitasTersedia?, kontak? }` | Memperbarui profil & kapasitas studio kreator. | `/kreator/profil` |
| `POST` | `/api/v1/kreator/portofolio` *(alias: `POST /api/v1/kreator/profil`)* | `{ judul, ringkasan?, gambar?, tahun? }` | `201`: menambah karya `Portofolio` (`gambar` disanitasi `/images/*` atau `/uploads/*`). | `/kreator/profil` |
| `DELETE` | `/api/v1/kreator/portofolio/:id` | Path: `id` | Menghapus karya portofolio milik kreator yang login. | `/kreator/profil` |
| `GET` | `/api/v1/kreator/layanan` | *(kosong)* | Semua `LayananKreator[]` milik kreator (aktif & nonaktif). | `/kreator/layanan` |
| `POST` | `/api/v1/kreator/layanan` | `{ judul, deskripsi, deliverables, harga (>0), estimasiHari (>0), jumlahRevisi? (default 2), aktif? (default true) }` | `201`: membuat paket jasa (*gig*) baru. | `/kreator/layanan` |
| `PATCH` | `/api/v1/kreator/layanan/:id` | Path: `id` · Body: field parsial `LayananRequest` | Memperbarui paket jasa milik kreator (minimal 1 field berubah). | `/kreator/layanan` |
| `DELETE` | `/api/v1/kreator/layanan/:id` | Path: `id` | Menghapus paket jasa milik kreator. | `/kreator/layanan` |
| `GET` | `/api/v1/kreator/brief-terbuka` | Query: `kategori`, `minAnggaran`, `maxHari` | Daftar `PermintaanJasa` bertipe `BRIEF` dengan status `MENINJAU` & `kreatorTerpilihId IS NULL` + flag `sudahMenawar` & `statusPenawaran`. | `/kreator/brief` |
| `GET` | `/api/v1/kreator/penawaran` | *(kosong)* | Riwayat `PenawaranJasa[]` yang pernah dikirim kreator (preload `permintaan.umkm`). | `/kreator/brief` |
| `POST` | `/api/v1/kreator/penawaran` | `{ permintaanId, hargaTawaran (>0), estimasiHari (>0), pesanProposal }` | `201`: kirim proposal ke brief terbuka (`409 BRIEF_CLOSED` jika tutup, `409 DUPLICATE_OFFER` jika sudah menawar). | `/kreator/brief` |
| `PATCH` | `/api/v1/kreator/permintaan/:id/tanggapan` | Path: `id` · Body: `{ aksi: "TERIMA" \| "TOLAK" }` | `TERIMA` → `DIKERJAKAN` (terkunci; klik ulang `409 BRIEF_LOCKED`). `TOLAK` pada `PAKET_LANGSUNG` → `BATAL`; `TOLAK` pada `BRIEF` → kembali `MENINJAU` & buka ulang penawaran lain. | `/kreator` |

---

### Grup 7: Workspace Admin — Kurator Ekosistem (`/api/v1/admin` — 4 Endpoint)

> Semua endpoint di grup ini wajib `AuthRequired()` + `RequireRoles("ADMIN")`.

| Method | Path | Request Body / Query | Response `data` & Aturan Bisnis | Dipakai di Frontend |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/admin/dashboard` | *(kosong)* | `{ umkms[], kreators[] (preload portofolio & layanan), kategoris[] (+ terpakaiCount), lokasis[] (+ terpakaiCount), permintaanStats: { totalBrief, paketLangsung, selesai } }`. | `/admin` |
| `PATCH` | `/api/v1/admin/verifikasi` | `{ target: "UMKM"\|"KREATOR"\|"LAYANAN", id, status, catatanAdmin? }` | - `UMKM`/`KREATOR`: `status` ∈ `MENUNGGU \| TERVERIFIKASI \| DITOLAK` (`DITOLAK` wajib `catatanAdmin` min 6 karakter).<br>- `LAYANAN`: `status` ∈ `AKTIF \| NONAKTIF` (moderasi tayang paket jasa). | `/admin` (`AdminPanelClient`) |
| `POST` | `/api/v1/admin/master` | `{ type: "KATEGORI"\|"LOKASI", nama, slug?, untuk? ("UMKM"\|"KREATOR"), kota? }` | `201`: membuat master `Kategori` atau `Lokasi` baru (`409 CONFLICT` jika duplikat). | `/admin` |
| `DELETE` | `/api/v1/admin/master` | Query: `type` (`KATEGORI`\|`LOKASI`), `id` | Menghapus master data; ditolak `400 HAS_RELATION` jika masih dipakai UMKM atau Kreator. | `/admin` |

---

## 4. Pemetaan Klien Frontend

- **Server-side / Shared API Client:** [frontend/src/lib/api-client.ts](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/frontend/src/lib/api-client.ts) — dipakai oleh Server Component (dengan `token` dari `getAuthToken()`) untuk memanggil `/api/v1/*`.
- **Browser Mutasi Client:** [frontend/src/lib/client-api.ts](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/frontend/src/lib/client-api.ts) — dipakai oleh Client Component (`apiJson`, `apiRequest`) ke `/api/v1/*` dengan cookie `HttpOnly` otomatis.
- **Transparent Proxy + Offline Showcase Fallback:** [frontend/src/app/api/[...path]/route.ts](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/frontend/src/app/api/%5B...path%5D/route.ts) & [frontend/src/lib/showcase-fallback.ts](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/frontend/src/lib/showcase-fallback.ts) — meneruskan seluruh `/api/*` ke Backend Go Fiber, dan menyediakan data fallback terparitas bila backend belum berjalan saat mode demo statis.
