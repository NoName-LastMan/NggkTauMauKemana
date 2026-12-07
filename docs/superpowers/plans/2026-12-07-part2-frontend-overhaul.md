# Bagian 2: Frontend Overhaul ("Bantu UMKM Naik Level") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Merombak total `frontend/` Next.js 16 agar 100% selaras dengan kontrak API Bagian 1: 1 halaman publik fokus katalog jasa kreator, dan 3 workspace terpisah (`UMKM` = 4 menu pembeli, `KREATOR` = 4 menu penjual, `ADMIN` = kurasi) tanpa sisa e-commerce/supplier/stok/SAW publik.

**Architecture:** Menggunakan Next.js 16 App Router dengan `localFont`, memisahkan layout & navigasi ketat per peran melalui `AppShell`, `MobileBottomNav`, dan `CommandPalette`. Mesin SAW yang sudah ada di `frontend/src/lib/saw/engine.ts` dipertahankan sebagai helper di balik tombol **"Urutkan Paling Cocok"** di katalog jasa dan daftar pelamar brief — tanpa halaman matriks/bobot terpisah.

**Tech Stack:** Next.js 16.4.6 (App Router), React 19, TypeScript, Tailwind CSS v4, Vitest, ESLint.

**Prasyarat:** **Bagian 1 (`docs/superpowers/plans/2026-12-07-part1-db-backend-overhaul.md`) harus sudah selesai dan lolos test/build.** Lingkup khusus **Bagian 2**: Hanya menyentuh `frontend/`. **Dilarang mengubah file di `prisma/` atau `backend/`.**

## Global Constraints

- **Aturan Next.js 16 (`AGENTS.md`):** Sebelum mengedit routing/layout/server component, cek panduan relevan di `frontend/node_modules/next/dist/docs/`.
- **Batas Menu Ketat:**
  - `PublicNavbar`: maks 2 tautan (`Cari Jasa`, `Cara Kerja`) + tombol Auth/Workspace.
  - `UMKM` (Pembeli): maks 4 menu (`Pesanan Saya`, `Cari Jasa`, `Brief Saya`, `Profil Usaha`).
  - `KREATOR` (Penjual): maks 4 menu (`Pesanan Masuk`, `Paket Jasa`, `Cari Brief`, `Profil & Portofolio`).
  - `ADMIN` (Kurator): 1 menu (`Kurasi & Verifikasi`).
- **Verifikasi Wajib:** Setiap task diakhiri dengan `npm --prefix frontend run build`, `npm --prefix frontend run lint`, dan `npm --prefix frontend test` lulus bersih.

## Review Focus

1. **Tautan mati (*broken links*):** Tidak boleh ada satupun referensi ke `/etalase`, `/umkm/etalase`, `/umkm/stok`, `/umkm/supplier`, `/umkm/riwayat`, atau `/kreator-lokal` di seluruh `frontend/src`.
2. **Kebocoran menu di `CommandPalette` & `MobileBottomNav`:** User `UMKM` tidak boleh melihat shortcut `/kreator/*` atau `/admin`; user `KREATOR` tidak boleh melihat `/umkm/*` atau `/admin`.
3. **Aksi "Pesan Paket Ini" berdasarkan status login:** Pengunjung belum login diarahkan ke `/masuk`; user `KREATOR` melihat info bahwa hanya akun UMKM yang dapat memesan jasa; user `UMKM` terverifikasi langsung membuka modal pesan paket (`layananId`).
4. **Kompatibilitas tipe API:** Semua tipe TypeScript di `api-client.ts` & `client-api.ts` cocok 100% dengan response JSON Bagian 1 (tidak lagi membaca `umkm.slug`, `umkm.temaEtalase`, `umkm.produk`, dll.).
5. **Offline font build:** `npm --prefix frontend run build` tetap lulus tanpa koneksi internet menggunakan font lokal di `frontend/src/app/fonts/`.

---

### Task 1: API Client, Kontrak Tipe, & Navigasi Terisolasi Per Peran

**Files:**
- Modify: `frontend/src/lib/api-client.ts`, `frontend/src/lib/client-api.ts`
- Modify: `frontend/src/lib/api-client.test.ts`, `frontend/src/lib/client-api.test.ts`
- Modify: `frontend/src/components/layout/PublicNavbar.tsx`, `frontend/src/components/layout/FooterMast.tsx`
- Modify: `frontend/src/components/layout/AppShell.tsx`, `frontend/src/components/layout/MobileBottomNav.tsx`
- Modify: `frontend/src/components/ui/CommandPalette.tsx`
- Modify: `frontend/src/app/sitemap.ts`
- Delete: `frontend/src/lib/wa-bag-store.ts`, `frontend/src/lib/wa-bag-store.test.ts`, `frontend/src/lib/whatsapp-order.ts`, `frontend/src/lib/whatsapp-order.test.ts`, `frontend/src/lib/storefront-themes.ts`, `frontend/src/lib/storefront-themes.test.ts`, `frontend/src/components/bag/WhatsAppBagDrawer.tsx`

**Interfaces:**
- Consumes: Endpoint Bagian 1 (`/api/v1/auth/me`, `/api/v1/jasa`, `/api/v1/jasa/kreator/:id`, `/api/v1/umkm/*`, `/api/v1/kreator/*`, `/api/v1/admin/*`, `/api/v1/dampak`).
- Produces:
  - Fungsi fetch publik: `getJasaCatalog(params)`, `getKreatorPublicDetail(id)`, `getDampakStats()`.
  - Fungsi fetch UMKM: `getUmkmDashboard()`, `updateUmkmProfil(payload)`, `createPermintaanJasa(payload)` (mendukung `layananId`), `getUmkmPermintaanList()`, `getBriefPenawaran(id)`, `acceptPenawaran(id, penawaranId)`, `recordWorkCompletion(payload)`.
  - Shell & navigasi 4 menu per peran yang ketat.

- [ ] **Step 1: Cek panduan Next.js 16 di `frontend/node_modules/next/dist/docs/`**
- [ ] **Step 2: Perbarui `api-client.test.ts` & `client-api.test.ts`** sesuai endpoint baru (`/jasa`, `/umkm/profil`, hapus etalase/produk/supplier/stok).
- [ ] **Step 3: Implementasikan pembaruan `api-client.ts`, `client-api.ts`, `PublicNavbar.tsx`, `FooterMast.tsx`, `AppShell.tsx`, `MobileBottomNav.tsx`, `CommandPalette.tsx`, `sitemap.ts`** dan hapus file legacy keranjang WA barang & tema toko.
- [ ] **Step 4: Jalankan test & lint**
  - Run: `npm --prefix frontend test && npm --prefix frontend run lint`
  - Expected: PASS.
- [ ] **Step 5: Commit**
  - `git add frontend && git commit -m "refactor(frontend): align API client and enforce 4-item role-isolated navigation"`

---

### Task 2: Halaman Depan Baru (`/`), Katalog Jasa (`/jasa`), Detail Kreator (`/jasa/[id]`), & `/dampak`

**Files:**
- Modify: `frontend/src/app/page.tsx`
- Create: `frontend/src/app/jasa/page.tsx`, `frontend/src/components/jasa/JasaCatalogClient.tsx`, `frontend/src/lib/saw/smart-sort.ts`, `frontend/src/lib/saw/smart-sort.test.ts`
- Create: `frontend/src/app/jasa/[id]/page.tsx`, `frontend/src/components/jasa/KreatorDetailClient.tsx`
- Modify: `frontend/src/app/dampak/page.tsx`, `frontend/src/components/impact/ImpactDashboardClient.tsx`
- Delete: `frontend/src/app/etalase/*`, `frontend/src/app/kreator-lokal/*`, `frontend/src/components/etalase/*`, `frontend/src/components/themes/*`, `frontend/src/components/landing/FeaturedStorefronts.tsx`, `frontend/src/components/landing/StorefrontThemeShowcase.tsx`, `frontend/src/components/landing/WeeklyFeaturedProducts.tsx`, `frontend/src/components/landing/LandingSawPlayground.tsx`

**Interfaces:**
- Consumes: `getJasaCatalog`, `getKreatorPublicDetail`, `createPermintaanJasa`, `frontend/src/lib/saw/engine.ts`.
- Produces:
  - `rankJasaSmart(items, priority)` di `frontend/src/lib/saw/smart-sort.ts`: mengurutkan paket jasa/pelamar memakai SAW berdasarkan harga (cost), estimasi hari (cost), dan rating (benefit).
  - `/`: Hero *"Bantu UMKM Naik Level Bersama Kreator Lokal"*, kategori jasa, cuplikan paket jasa aktif, cara kerja 3 langkah, CTA *"Saya UMKM — Cari Jasa"* & *"Saya Kreator — Jual Jasa"*.
  - `/jasa`: Grid paket jasa + filter + tombol **"Urutkan Paling Cocok"**.
  - `/jasa/[id]`: Profil kreator, portofolio, daftar paket jasa, ulasan, dan tombol **"Pesan Paket Ini"**.

- [ ] **Step 1: Tulis unit test di `frontend/src/lib/saw/smart-sort.test.ts`** untuk memastikan `rankJasaSmart` mengurutkan deterministik saat prioritas hemat vs cepat vs seimbang.
- [ ] **Step 2: Jalankan test untuk verifikasi gagal**
  - Run: `npm --prefix frontend test -- src/lib/saw/smart-sort.test.ts`
  - Expected: FAIL.
- [ ] **Step 3: Implementasikan `smart-sort.ts`, `/`, `/jasa`, `/jasa/[id]`, rapikan `/dampak`, dan hapus seluruh halaman/komponen etalase lama**
- [ ] **Step 4: Verifikasi build, lint, dan test**
  - Run: `npm --prefix frontend run build && npm --prefix frontend run lint && npm --prefix frontend test`
  - Expected: PASS.
- [ ] **Step 5: Commit**
  - `git add frontend && git commit -m "feat(frontend): rebuild landing, jasa catalog with smart sorting, and creator detail page"`

---

### Task 3: Workspace Pembeli `UMKM` (`/umkm/*`)

**Files:**
- Modify: `frontend/src/app/umkm/layout.tsx`, `frontend/src/app/umkm/page.tsx`
- Create: `frontend/src/app/umkm/brief/page.tsx`, `frontend/src/app/umkm/brief/baru/page.tsx`, `frontend/src/app/umkm/brief/[id]/page.tsx`, `frontend/src/app/umkm/profil/page.tsx`
- Create: `frontend/src/components/umkm/UmkmOrdersClient.tsx`, `frontend/src/components/umkm/UmkmBriefListClient.tsx`, `frontend/src/components/umkm/UmkmBriefDetailClient.tsx`, `frontend/src/components/umkm/UmkmProfilFormClient.tsx`
- Delete: `frontend/src/app/umkm/etalase/*`, `frontend/src/app/umkm/stok/*`, `frontend/src/app/umkm/supplier/*`, `frontend/src/app/umkm/riwayat/*`, `frontend/src/app/umkm/kreator/*`, `frontend/src/components/operations/*`, `frontend/src/components/umkm/UmkmEtalaseManager.tsx`, `frontend/src/components/umkm/UmkmCockpitClient.tsx`, `frontend/src/components/history/*`, `frontend/src/components/saw/SawDecisionStudio.tsx`

**Interfaces:**
- Consumes: API UMKM dari Task 1 & `rankJasaSmart` dari Task 2.
- Produces:
  - `/umkm` (**Pesanan Saya**): Ringkasan 3 angka + daftar pesanan aktif/selesai + tombol WhatsApp kreator + tombol *"Tandai Selesai & Beri Ulasan"*.
  - `/umkm/brief`, `/umkm/brief/baru`, `/umkm/brief/[id]` (**Brief Saya**): Buat brief, lihat pelamar, tombol **"Urutkan Pelamar Terbaik"**, dan pilih kreator.
  - `/umkm/profil` (**Profil Usaha**): Form profil usaha ringkas tanpa etalase/produk/tema.

- [ ] **Step 1: Implementasikan 4 halaman & komponen workspace `UMKM` (`/umkm`, `/umkm/brief*`, `/umkm/profil`)**
- [ ] **Step 2: Hapus halaman & komponen legacy UMKM (etalase, stok, supplier, riwayat, SAW studio)**
- [ ] **Step 3: Verifikasi build, lint, dan test**
  - Run: `npm --prefix frontend run build && npm --prefix frontend run lint && npm --prefix frontend test`
  - Expected: PASS.
- [ ] **Step 4: Commit**
  - `git add frontend && git commit -m "feat(frontend): rebuild UMKM buyer workspace (orders, briefs, profile)"`

---

### Task 4: Workspace Penjual `KREATOR` (`/kreator/*`), Halaman Auth, & Audit Akhir

**Files:**
- Create: `frontend/src/app/kreator/layout.tsx` (`requireKreatorWorkspace()` + `AppShell role="KREATOR"`)
- Modify: `frontend/src/app/kreator/page.tsx` (**Pesanan Masuk**)
- Create: `frontend/src/app/kreator/layanan/page.tsx` (**Paket Jasa**)
- Create: `frontend/src/app/kreator/brief/page.tsx` (**Cari Brief UMKM**)
- Create: `frontend/src/app/kreator/profil/page.tsx` (**Profil & Portofolio**)
- Create: `frontend/src/components/kreator/KreatorOrdersClient.tsx`, `frontend/src/components/kreator/KreatorGigsClient.tsx`, `frontend/src/components/kreator/KreatorOpenBriefsClient.tsx`, `frontend/src/components/kreator/KreatorProfileClient.tsx`
- Delete: `frontend/src/components/kreator/KreatorWorkspaceClient.tsx`
- Modify: `frontend/src/components/auth/AuthClient.tsx`, `frontend/src/app/daftar/page.tsx`, `frontend/src/app/masuk/page.tsx`

**Interfaces:**
- Consumes: API Kreator & Auth dari Task 1.
- Produces:
  - 4 halaman penjual kreator yang terpisah rapi (Pesanan Masuk + Terima/Tolak, CRUD Paket Jasa, Lamar Brief Terbuka, Profil & Portofolio).
  - Copywriting `/masuk` & `/daftar` yang tegas membedakan *"UMKM — Cari Jasa"* vs *"Kreator — Jual Jasa"*.

- [ ] **Step 1: Implementasikan `kreator/layout.tsx` dan pecah workspace `KREATOR` menjadi 4 halaman fokus**
- [ ] **Step 2: Perbarui copywriting `/masuk` & `/daftar` serta pastikan `AdminPanelClient.tsx` tidak mereferensikan field legacy**
- [ ] **Step 3: Audit tautan mati & verifikasi akhir frontend**
  - Grep di `frontend/src`: pastikan nol referensi ke `/etalase`, `/umkm/stok`, `/umkm/supplier`, `/umkm/etalase`, `/kreator-lokal`.
  - Run: `npm --prefix frontend run build && npm --prefix frontend run lint && npm --prefix frontend test`
  - Expected: Semua exit 0.
- [ ] **Step 4: Commit**
  - `git add frontend && git commit -m "feat(frontend): split Kreator seller workspace into 4 pages and finalize frontend overhaul"`
