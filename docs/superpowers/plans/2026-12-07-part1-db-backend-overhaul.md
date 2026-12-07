# Bagian 1: Database & Backend Overhaul ("Bantu UMKM Naik Level") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Merombak total database PostgreSQL/Prisma (dari 20 tabel menjadi 11 tabel inti) dan backend Go Fiber agar 100% fokus pada platform **"Membantu UMKM Naik Level Bersama Kreator Lokal"** dengan batas peran tegas (`UMKM` = 100% Pembeli Jasa, `KREATOR` = 100% Penjual Jasa, `ADMIN` = Kurator) tanpa menyentuh `frontend/`.

**Architecture:** Database dibersihkan terlebih dahulu di `prisma/schema.prisma`, `prisma/seed.ts`, dan `backend/models/models.go` (menghapus tabel e-commerce, supplier, stok, dan 6 tabel audit SAW lama; menambah relasi native `layananId` & `tipe` di `PermintaanJasa`). Selanjutnya backend Go Fiber memisahkan namespace publik (`/api/v1/jasa/*`), pembeli (`/api/v1/umkm/*`), penjual (`/api/v1/kreator/*`), dan kurator (`/api/v1/admin/*`), serta membuang seluruh route/controller legacy.

**Tech Stack:** PostgreSQL, Prisma 7 (`prisma7.config.ts`), TypeScript (`tsx` untuk seed), Go 1.22+ (Fiber v2, GORM, `testing`).

**Spec / Acuan:**
- `Rulebook Web Application Techcomfest 2027.pdf` — Sub-Tema 2 (*Economy & Digital Empowerment* — UMKM/Ekonomi Kreatif, SDG 8), deadline 18 Desember 2026 pukul 23.59 WIB.
- Lingkup khusus **Bagian 1**: Hanya menyentuh `prisma/` dan `backend/`. **Dilarang mengubah file di `frontend/`** dalam rencana ini.

## Global Constraints

- **Skema DB Bersih (11 Tabel Inti):** Hapus `Produk`, `KunjunganEtalase`, `Supplier`, `EstimasiStok`, `MasalahKeputusan`, `Alternatif`, `Kriteria`, `Penilaian`, `HasilKeputusan`, `LogKeputusan`, serta enum `JenisKeputusan` & `ArahKriteria`.
- **Batas Peran Mutlak:** `UMKM` hanya boleh mengakses `/api/v1/umkm/*`; `KREATOR` hanya boleh mengakses `/api/v1/kreator/*`; `ADMIN` hanya boleh mengakses `/api/v1/admin/*`. Semua rute publik berada di `/api/v1/jasa/*`, `/api/v1/master/*`, dan `/api/v1/dampak`.
- **Verifikasi Wajib:** Setiap perubahan backend harus lolos `cd backend && go test ./...` dan `cd backend && go build -o server main.go`.

## Review Focus

1. **Kebocoran rute lintas peran:** JWT `KREATOR` mengakses `/api/v1/umkm/*` wajib `403`; JWT `UMKM` mengakses `/api/v1/kreator/*` wajib `403`; tanpa token wajib `401`.
2. **Konflik rute publik vs privat Kreator:** Endpoint publik `/api/v1/jasa`, `/api/v1/jasa/kreator`, `/api/v1/jasa/kreator/:id`, `/api/v1/jasa/kreator/:id/layanan` tidak boleh dicegat middleware `/api/v1/kreator/*`.
3. **Pesan paket jasa langsung (`layananId`) pada layanan nonaktif / kreator belum terverifikasi:** `POST /api/v1/umkm/permintaan-jasa` dengan `layananId` wajib menolak (`404`/`400`) jika layanan `aktif = false` atau kreator tidak `TERVERIFIKASI`.
4. **Akun `MENUNGGU` / `DITOLAK`:** Tetap bisa login dan memanggil `GET /api/v1/auth/me` serta `POST /api/v1/auth/ajukan-ulang`, tetapi seluruh endpoint kerja `/api/v1/umkm/*` dan `/api/v1/kreator/*` wajib `403`.
5. **Rute legacy benar-benar mati:** `/api/v1/etalase`, `/api/v1/umkm/produk`, `/api/v1/umkm/supplier`, `/api/v1/umkm/stok`, `/api/v1/saw/commit`, `/api/v1/umkm/riwayat` wajib `404`.

---

### Task 1: Database — Rombak Skema Prisma (20 → 11 Tabel), Seed Data, & Model Go

**Files:**
- Modify: `prisma/schema.prisma`
- Modify: `prisma/seed.ts`
- Modify: `backend/models/models.go`
- Delete: `backend/controllers/saw.go`

**Interfaces:**
- Produces:
  - 11 tabel inti di `prisma/schema.prisma` dan struct GORM identik di `backend/models/models.go`:
    1. `Pengguna` (hapus relasi `logKeputusan`)
    2. `Admin`
    3. `Kategori` (`untuk`: `"UMKM"` | `"KREATOR"`)
    4. `Lokasi`
    5. `Umkm` (hapus `slug`, `jamBuka`, `temaEtalase`, `jumlahKunjungan`, serta relasi `produk`, `kunjungan`, `supplier`, `estimasiStok`, `masalahKeputusan`)
    6. `Kreator`
    7. `Portofolio`
    8. `LayananKreator` (tambah relasi balik `permintaan PermintaanJasa[]`)
    9. `PermintaanJasa` (tambah `tipe String @default("BRIEF")` — `"BRIEF"` | `"PAKET_LANGSUNG"`, dan `layananId String?` dengan relasi opsional ke `LayananKreator` + `@@index([layananId])`)
    10. `PenawaranJasa`
    11. `HistoriKerja`

- [ ] **Step 1: Perbarui `prisma/schema.prisma` menjadi 11 tabel inti**
  - Hapus 10 model lama dan 2 enum SAW (`JenisKeputusan`, `ArahKriteria`).
  - Bersihkan model `Umkm` dan tambahkan `tipe` + `layananId` pada `PermintaanJasa`.

- [ ] **Step 2: Generate Prisma client & sinkronkan PostgreSQL**
  - Run: `npm run db:generate`
  - Run: `npm run db:push -- --force-reset` (pastikan PostgreSQL lokal aktif; jika belum, jalankan `npm run db:dev`).
  - Expected: Prisma client ter-generate tanpa error & 11 tabel terbentuk bersih di PostgreSQL.

- [ ] **Step 3: Perbarui `prisma/seed.ts` untuk 11 tabel inti & jalankan seed**
  - Isi akun demo siap pakai: 1 `ADMIN`, beberapa `UMKM` (`TERVERIFIKASI` & `MENUNGGU`), beberapa `KREATOR` (`TERVERIFIKASI` & `MENUNGGU`) lengkap dengan `Portofolio` & `LayananKreator`, contoh `PermintaanJasa` (`BRIEF` & `PAKET_LANGSUNG`), `PenawaranJasa`, dan `HistoriKerja`.
  - Run: `npm run db:seed`
  - Expected: Exit 0 tanpa error.

- [ ] **Step 4: Selaraskan `backend/models/models.go` & hapus `backend/controllers/saw.go`**
  - Hapus struct model yang sudah dibuang dari DB, bersihkan struct `Umkm`, dan tambahkan `Tipe`, `LayananID`, `Layanan` di struct `PermintaanJasa`.

- [ ] **Step 5: Commit**
  - `git add prisma backend/models backend/controllers/saw.go && git commit -m "refactor(db): slim Prisma schema, seed, and Go models to 11 core tables"`

---

### Task 2: Backend — Kontrak Auth `/me`, Pemisahan Namespace Rute, & Katalog Jasa Publik

**Files:**
- Modify: `backend/controllers/auth.go` (`Login`, `Register`, `Me`, tambah `buildWorkspaceContract`)
- Modify: `backend/controllers/bursa_kreator.go` (tambah `GetPublicLayananList`, perbaiki query `Umkm` tanpa kolom `slug`)
- Modify: `backend/routes/routes.go` (`SetupRoutes`)
- Delete: `backend/controllers/etalase.go`, `backend/controllers/supplier.go`, `backend/controllers/stok.go`
- Create: `backend/routes/routes_test.go`

**Interfaces:**
- Produces:
  - `GET /api/v1/auth/me` & `POST /api/v1/auth/login` mengembalikan `data.workspace`:
    `{ "role": "UMKM"|"KREATOR"|"ADMIN", "mode": "PEMBELI"|"PENJUAL"|"KURATOR", "homePath": "/umkm"|"/kreator"|"/admin", "verified": bool }`.
  - `GET /api/v1/jasa` (publik): daftar `LayananKreator` aktif milik kreator `TERVERIFIKASI` + preload `Kreator` (`Kategori`, `Lokasi`), mendukung query `?q=`, `?kategori=`, `?lokasi=`, `?maxHarga=`.
  - `GET /api/v1/jasa/kreator` (publik): daftar kreator `TERVERIFIKASI`.
  - `GET /api/v1/jasa/kreator/:id` (publik): detail kreator + portofolio + layanan aktif + ulasan.
  - `GET /api/v1/jasa/kreator/:id/layanan` (publik): daftar paket jasa aktif kreator.
  - Semua rute legacy (`/etalase/*`, `/umkm/produk*`, `/umkm/supplier*`, `/umkm/stok*`, `/saw/commit`, `/umkm/riwayat*`) mengembalikan `404`.

- [ ] **Step 1: Tulis unit test di `backend/routes/routes_test.go`**
  - `TestRemovedLegacyRoutesReturn404`
  - `TestRoleIsolationBlocksCrossAccess` (`UMKM` → `/kreator/*` = `403`, `KREATOR` → `/umkm/*` = `403`, tanpa token = `401`)
  - `TestPublicJasaRoutesDoNotRequireAuth`

- [ ] **Step 2: Jalankan test untuk verifikasi gagal sebelum implementasi**
  - Run: `cd backend && go test ./routes/... -v`
  - Expected: FAIL.

- [ ] **Step 3: Implementasikan `buildWorkspaceContract` di `auth.go`, `GetPublicLayananList` di `bursa_kreator.go`, rapikan `routes.go`, dan hapus controller legacy**
  - Pastikan `Register` di `auth.go` tidak lagi mengisi kolom `Slug`, `JamBuka`, atau `TemaEtalase` yang sudah dihapus dari `Umkm`.

- [ ] **Step 4: Jalankan test paket routes & middleware**
  - Run: `cd backend && go test ./routes/... ./middleware/... -v`
  - Expected: PASS.

- [ ] **Step 5: Commit**
  - `git add backend && git commit -m "refactor(backend): enforce strict role namespaces and add public jasa catalog"`

---

### Task 3: Backend — Pesan Paket Jasa Langsung (`layananId`), Dashboard Ringkas, & Statistik Dampak SDG 8

**Files:**
- Modify: `backend/controllers/permintaan.go` (`CreatePermintaanJasa`)
- Modify: `backend/controllers/umkm.go` (`GetUmkmDashboard`, `UpdateProfilUmkm` — hapus seluruh handler `Produk`)
- Modify: `backend/controllers/public.go` (`GetDampakStats` — fokus metrik kolaborasi SDG 8 tanpa tabel `Produk`/`KunjunganEtalase`/`LogKeputusan`)
- Modify: `backend/controllers/admin.go` (pastikan tidak ada referensi kolom/tabel yang dihapus)
- Modify: `backend/controllers/umkm_validation_test.go`
- Create: `backend/controllers/permintaan_test.go`

**Interfaces:**
- Consumes: `models.LayananKreator`, `models.PermintaanJasa`, `models.Kreator`, `models.HistoriKerja` dari Task 1.
- Produces:
  - `POST /api/v1/umkm/permintaan-jasa` mendukung 2 mode:
    1. **Brief Terbuka** (tanpa `layananId`): `tipe = "BRIEF"`, `status = "MENINJAU"`, `kreatorTerpilihId = nil`.
    2. **Pesan Paket Langsung** (dengan `layananId`): validasi `layanan.Aktif == true` & `kreator.StatusVerifikasi == "TERVERIFIKASI"`, set `tipe = "PAKET_LANGSUNG"`, `layananId = &layanan.ID`, `anggaranMaks = layanan.Harga`, `tenggatHari = layanan.EstimasiHari`, `kreatorTerpilihId = &layanan.KreatorID`, `status = "DIPILIH"`.
  - `GET /api/v1/umkm/dashboard`: `{ umkm, ringkasan: { briefTerbuka, pesananBerjalan, pesananSelesai }, pesananTerbaru }`.
  - `PATCH /api/v1/umkm/profil`: update profil usaha UMKM (`namaUsaha`, `deskripsi`, `kategoriId`, `lokasiId`, `alamatLengkap`, `kontak`, `fotoSampul`).
  - `GET /api/v1/dampak`: `{ totalUmkmTerverifikasi, totalKreatorTerverifikasi, totalPaketJasa, totalKolaborasiSelesai, rataRataRating }`.

- [ ] **Step 1: Tulis unit test di `backend/controllers/permintaan_test.go`**
  - Uji validasi body kosong / anggaran ≤ 0 / tenggat ≤ 0 → `400`.
  - Uji pemesanan paket langsung pada layanan nonaktif / kreator belum terverifikasi → `404`/`400`.

- [ ] **Step 2: Jalankan test untuk verifikasi gagal**
  - Run: `cd backend && go test ./controllers/... -run TestCreatePermintaan -v`
  - Expected: FAIL.

- [ ] **Step 3: Implementasikan perubahan di `permintaan.go`, `umkm.go`, `public.go`, `admin.go`, dan perbarui `umkm_validation_test.go`**

- [ ] **Step 4: Verifikasi akhir Bagian 1 (Full Backend Test & Build)**
  - Run: `cd backend && go test ./... -v`
  - Run: `cd backend && go build -o server main.go`
  - Expected: Seluruh test PASS dan binary `backend/server` berhasil di-build tanpa error.

- [ ] **Step 5: Commit**
  - `git add backend && git commit -m "feat(backend): support direct gig ordering, clean UMKM profile, and SDG 8 impact stats"`
