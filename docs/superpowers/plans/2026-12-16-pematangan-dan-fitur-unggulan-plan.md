# Pematangan Rombakan & Fitur Nilai Wah Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menuntaskan seluruh sisa rombakan 7 Desember ("Bantu UMKM Naik Level Bersama Kreator Lokal"), menghapus seluruh tautan dan komponen legacy, menyinkronkan mode offline fallback, serta mengaktifkan 7 fitur nilai wah untuk Techcomfest 2027.

**Architecture:** Menggunakan Next.js 16.4 (`cacheComponents: true`, `connection()`, font lokal) di `frontend/` yang terisolasi ketat per peran (`UMKM` = Pembeli, `KREATOR` = Penjual, `ADMIN` = Kurator) dan berkomunikasi melalui reverse proxy `/api/*` ke REST API Go Fiber (`backend/`) serta PostgreSQL 11 tabel (`prisma/schema.prisma`) tanpa migrasi skema tambahan. Seluruh perhitungan peringkat dan sensitivitas memakai mesin SAW murni di `frontend/src/lib/saw/engine.ts`.

**Tech Stack:** Go 1.23+ (Fiber v2, GORM, `testing`), PostgreSQL + Prisma 7, Next.js 16.4.6, React 19.3, TypeScript 5, Tailwind CSS v4, Motion 14, Vitest, ESLint 9.

**Spec:** [2026-12-16-pematangan-dan-nilai-wah-design.md](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/docs/superpowers/specs/2026-12-16-pematangan-dan-nilai-wah-design.md)

## Global Constraints

- **Skema Database Tetap 11 Tabel:** Tidak mengubah `prisma/schema.prisma`; kolom `PermintaanJasa.status` bertipe `String` sehingga penambahan status `"DIKERJAKAN"` tidak memerlukan migrasi DB.
- **Aturan Next.js 16 (`AGENTS.md`):** Sebelum mengedit halaman/layout Server Component, cek panduan di `frontend/node_modules/next/dist/docs/`. Wajib `await connection()` pada komponen dinamis yang membaca cookie/API saat `cacheComponents: true`.
- **Isolasi Peran Ketat:** `UMKM` hanya mengakses `/umkm/*` & `/api/v1/umkm/*`; `KREATOR` hanya mengakses `/kreator/*` & `/api/v1/kreator/*`; `ADMIN` hanya mengakses `/admin` & `/api/v1/admin/*`.
- **Nol Tautan Mati & Nol Legacy:** Tidak boleh ada sisa referensi `/etalase`, `/umkm/etalase`, `/umkm/stok`, `/umkm/supplier`, `/umkm/riwayat`, `/umkm/kreator`, atau `/kreator-lokal` di seluruh `frontend/src`.
- **Verifikasi Wajib:** Backend wajib lolos `cd backend && go test ./... && go build -o server main.go`; Frontend wajib lolos `npm --prefix frontend test`, `npm --prefix frontend run lint`, dan `npm --prefix frontend run build`.

## Review Focus

1. **Penolakan pesanan `PAKET_LANGSUNG` tidak boleh bocor ke Bursa Brief Terbuka:** `RespondToAssignedBrief` dengan `aksi: "TOLAK"` pada pesanan `PAKET_LANGSUNG` wajib mengubah status menjadi `"BATAL"` (bukan `"MENINJAU"`), dan `GetOpenBriefsForKreator` wajib menyaring `"tipe" = 'BRIEF'`.
2. **Gating verifikasi di `/jasa/[id]` & `showcase-fallback.ts`:** Akun `UMKM` berstatus `MENUNGGU`/`DITOLAK` tidak boleh melihat form pemesanan aktif pada `/jasa/[id]` dan `showcase-fallback.ts` wajib mengembalikan `403 VERIFICATION_REQUIRED` saat akun belum `TERVERIFIKASI`.
3. **Konsistensi MoU & Analisis SAW pada `BRIEF` dengan penawaran melampaui budget:** Mode Analisis Transparan SAW di `/umkm/brief/[id]` wajib menandai seluruh penawaran sebagai `eligible: true` (selaras Mode Ringkas `rankJasaSmart`) agar grafik radar tidak kosong, sambil menampilkan lencana peringatan bila melebihi `anggaranMaks` atau `tenggatHari`, dan MoU 1-Halaman memakai `hargaTawaran`/`estimasiHari` proposal berstatus `DITERIMA`.
4. **Pembatalan brief `MENINJAU` & penguncian pasca-konfirmasi:** UMKM hanya dapat membatalkan brief saat `status === "MENINJAU"` dan `kreatorTerpilihId == null`; Kreator tidak dapat mengonfirmasi ulang pesanan yang sudah `"DIKERJAKAN"`, `"SELESAI"`, atau `"BATAL"`.
5. **Nol error build saat penghapusan bertahap file legacy:** Halaman baru `/umkm/*`, `/kreator/*`, dan `/admin` harus terpasang sebelum atau bersamaan dengan penghapusan `StorefrontLivePreview.tsx`, `storefront-themes.ts`, `UmkmCockpitClient.tsx`, dan `KreatorWorkspaceClient.tsx` sehingga setiap commit selalu lolos `next build`.

---

## File Structure Overview

- **Backend & Dev Script (Task 1):**
  - Modify: `backend/controllers/bursa_kreator.go`, `backend/controllers/permintaan.go`, `backend/controllers/kreator.go`, `backend/controllers/umkm.go`, `backend/controllers/public.go`, `backend/controllers/admin.go`, `backend/routes/routes.go`, `dev.sh`
  - Test: `backend/controllers/bursa_kreator_test.go`, `backend/controllers/permintaan_test.go`, `backend/routes/routes_test.go`
- **API Client, Offline Fallback, & Komponen Bersama Nilai Wah (Task 2):**
  - Modify: `frontend/src/lib/api-client.ts`, `frontend/src/lib/api-client.test.ts`, `frontend/src/lib/showcase-fallback.ts`, `frontend/src/lib/showcase-fallback.test.ts`, `frontend/src/lib/saw/agreement.ts`
  - Create: `frontend/src/lib/saw/agreement.test.ts`, `frontend/src/components/orders/OrderTimeline.tsx`, `frontend/src/components/orders/AgreementPrintModal.tsx`
- **Workspace Pembeli UMKM & Cleanup Legacy UMKM (Task 3):**
  - Modify: `frontend/src/app/umkm/page.tsx`
  - Create: `frontend/src/app/umkm/brief/page.tsx`, `frontend/src/app/umkm/brief/baru/page.tsx`, `frontend/src/app/umkm/brief/[id]/page.tsx`, `frontend/src/app/umkm/profil/page.tsx`, `frontend/src/components/umkm/UmkmOrdersClient.tsx`, `frontend/src/components/umkm/UmkmBriefListClient.tsx`, `frontend/src/components/umkm/UmkmBriefCreateClient.tsx`, `frontend/src/components/umkm/UmkmBriefDetailClient.tsx`, `frontend/src/components/umkm/UmkmProfilFormClient.tsx`, `frontend/src/components/umkm/BriefSawExplorer.tsx`
  - Delete: `frontend/src/app/umkm/etalase/`, `frontend/src/app/umkm/stok/`, `frontend/src/app/umkm/supplier/`, `frontend/src/app/umkm/riwayat/`, `frontend/src/app/umkm/kreator/`, `frontend/src/components/operations/`, `frontend/src/components/history/`, `frontend/src/components/themes/`, `frontend/src/components/umkm/UmkmEtalaseManager.tsx`, `frontend/src/components/umkm/UmkmCockpitClient.tsx`, `frontend/src/components/kreator/CreatorBriefWizard.tsx`, `frontend/src/components/kreator/BriefProposalsPanel.tsx`, `frontend/src/components/saw/SawDecisionStudio.tsx`
- **Workspace Penjual Kreator (Task 4):**
  - Create: `frontend/src/app/kreator/layout.tsx`, `frontend/src/app/kreator/layanan/page.tsx`, `frontend/src/app/kreator/brief/page.tsx`, `frontend/src/app/kreator/profil/page.tsx`, `frontend/src/components/kreator/KreatorOrdersClient.tsx`, `frontend/src/components/kreator/KreatorGigsClient.tsx`, `frontend/src/components/kreator/KreatorOpenBriefsClient.tsx`, `frontend/src/components/kreator/KreatorProfileClient.tsx`
  - Modify: `frontend/src/app/kreator/page.tsx`
  - Delete: `frontend/src/components/kreator/KreatorWorkspaceClient.tsx`, `frontend/src/components/kreator/KreatorDirectoryClient.tsx`
- **Admin Moderasi Layanan, Auth/Onboarding, Legal, & Final Lib Cleanup (Task 5):**
  - Modify: `frontend/src/app/admin/page.tsx`, `frontend/src/components/admin/AdminPanelClient.tsx`, `frontend/src/components/auth/AuthClient.tsx`, `frontend/src/components/auth/VerificationOnboardingClient.tsx`, `frontend/src/app/not-found.tsx`, `frontend/src/app/robots.ts`, `frontend/src/app/privasi/page.tsx`, `frontend/src/app/ketentuan/page.tsx`
  - Delete: `frontend/src/lib/wa-bag-store.ts`, `frontend/src/lib/wa-bag-store.test.ts`, `frontend/src/lib/whatsapp-order.ts`, `frontend/src/lib/whatsapp-order.test.ts`, `frontend/src/lib/storefront-themes.ts`, `frontend/src/lib/storefront-themes.test.ts`, `frontend/src/lib/open-hours.ts`, `frontend/src/lib/open-hours.test.ts`, `frontend/src/lib/saw/health.ts`, `frontend/src/lib/saw/health.test.ts`
- **Fitur Nilai Wah Publik & Gating Verifikasi (Task 6):**
  - Create: `frontend/src/lib/saw/readiness-quiz.ts`, `frontend/src/lib/saw/readiness-quiz.test.ts`, `frontend/src/components/jasa/VisualReadinessQuiz.tsx`, `frontend/src/components/impact/ImpactDashboardClient.tsx`
  - Modify: `frontend/src/app/page.tsx`, `frontend/src/components/jasa/JasaCatalogClient.tsx`, `frontend/src/app/jasa/page.tsx`, `frontend/src/app/jasa/[id]/page.tsx`, `frontend/src/components/jasa/KreatorDetailClient.tsx`, `frontend/src/app/dampak/page.tsx`
- **Optimasi Gambar, Dokumentasi Repo, & Audit Akhir (Task 7):**
  - Modify: `frontend/src/app/page.tsx`, `frontend/src/components/jasa/JasaCatalogClient.tsx`, `frontend/src/components/jasa/KreatorDetailClient.tsx`, `README.md`, `DESIGN.md`

---

### Task 1: Backend Go Lifecycle (`DIKERJAKAN`, `CancelUmkmPermintaan`), Preloads, & Moderasi Layanan

**Files:**
- Modify: `backend/controllers/bursa_kreator.go`
- Modify: `backend/controllers/permintaan.go`
- Modify: `backend/controllers/kreator.go`
- Modify: `backend/controllers/umkm.go`
- Modify: `backend/controllers/public.go`
- Modify: `backend/controllers/admin.go`
- Modify: `backend/routes/routes.go`
- Modify: `dev.sh`
- Test: `backend/controllers/permintaan_test.go`, `backend/controllers/bursa_kreator_test.go`, `backend/routes/routes_test.go`

**Interfaces:**
- Produces:
  - `PATCH /api/v1/kreator/permintaan/:id/tanggapan`: `TERIMA` mengubah `PermintaanJasa.Status` menjadi `"DIKERJAKAN"` (menolak `409 BRIEF_LOCKED` jika status sudah `"DIKERJAKAN"`, `"SELESAI"`, atau `"BATAL"`). `TOLAK` pada `Tipe == "PAKET_LANGSUNG"` mengubah `Status` menjadi `"BATAL"`; pada `Tipe == "BRIEF"` mengembalikan `KreatorTerpilihID = nil` & `Status = "MENINJAU"`.
  - `GetOpenBriefsForKreator`: menambahkan syarat `"tipe" = 'BRIEF'`.
  - `PATCH /api/v1/umkm/permintaan-jasa/:id/batal` (`CancelUmkmPermintaan`): khusus UMKM pemilik saat `status == "MENINJAU"` dan `kreatorTerpilihId == nil` → set `status = "BATAL"` + proposal `"DITOLAK"`.
  - `GetKreatorDashboard`: preload `"Umkm.Lokasi"`, `"Layanan"`, `"Penawaran"`, `"HistoriKerja"` pada `activeBriefs`.
  - `GetUmkmPermintaanList` & `GetPermintaanJasaDetail`: preload `"Umkm.Lokasi"`, `"KreatorTerpilih.Lokasi"`, `"Penawaran"`.
  - `GetUmkmDashboard` & `GetDampakStats`: menghitung `"DIPILIH"` dan `"DIKERJAKAN"` ke dalam `pesananBerjalan` dan `totalBriefTerpenuhi`.
  - `VerifyEntity` (`admin.go`): `case "LAYANAN":` untuk set `LayananKreator.Aktif` (`status` `"AKTIF"`/`"NONAKTIF"`), dan `GetAdminDashboard` menyertakan `permintaanStats`.

- [ ] **Step 1: Tulis unit test gagal di `backend/controllers/permintaan_test.go` & `bursa_kreator_test.go` & `routes_test.go`**

Tambahkan pengujian untuk:
1. `TestRespondToDirectOrderAndCancelBrief`:
   - `RespondToAssignedBrief` `TERIMA` pada `PAKET_LANGSUNG` mengubah `status` di DB menjadi `"DIKERJAKAN"`, lalu pemanggilan kedua mengembalikan `409`.
   - `RespondToAssignedBrief` `TOLAK` pada `PAKET_LANGSUNG` mengubah `status` menjadi `"BATAL"`, dan `GetOpenBriefsForKreator` tidak memunculkan item `"PAKET_LANGSUNG"`.
   - `CancelUmkmPermintaan` pada brief `"MENINJAU"` mengembalikan `200` dan mengubah status menjadi `"BATAL"`, sedangkan pada pesanan `"DIPILIH"` mengembalikan `409`.
2. `TestAdminVerifyLayanan`:
   - `VerifyEntity` dengan `target: "LAYANAN"`, `status: "NONAKTIF"` mengembalikan `200` dan mengubah `LayananKreator.Aktif == false` di DB.
3. Di `routes_test.go`, verifikasi `PATCH /api/v1/umkm/permintaan-jasa/123/batal` mengembalikan `401` tanpa token dan `403` jika diakses token `KREATOR`.

- [ ] **Step 2: Jalankan Go test untuk verifikasi gagal**

Run: `cd backend && go test ./... -v`
Expected: FAIL pada test baru karena status `"DIKERJAKAN"`, `CancelUmkmPermintaan`, dan target `"LAYANAN"` belum diimplementasikan.

- [ ] **Step 3: Implementasikan pembaruan controller, rute, dan auto-rebuild di `dev.sh`**
  - Perbarui `RespondToAssignedBrief`, `GetOpenBriefsForKreator`, dan `GetUmkmPermintaanList` di `backend/controllers/bursa_kreator.go`.
  - Tambahkan `CancelUmkmPermintaan` dan lengkapi preload `GetPermintaanJasaDetail` di `backend/controllers/permintaan.go`.
  - Perbarui preload `GetKreatorDashboard` di `backend/controllers/kreator.go`.
  - Sertakan `"DIKERJAKAN"` pada query hitungan di `backend/controllers/umkm.go` dan `backend/controllers/public.go`.
  - Tambahkan `case "LAYANAN":` pada `VerifyEntity` serta `permintaanStats` pada `GetAdminDashboard` di `backend/controllers/admin.go`.
  - Daftarkan `umkm.Patch("/permintaan-jasa/:id/batal", controllers.CancelUmkmPermintaan)` di `backend/routes/routes.go`.
  - Perbarui `dev.sh` baris 131 agar otomatis rebuild `backend/server` apabila terdapat file `.go` yang lebih baru daripada binary (`find "$ROOT_DIR/backend" -name '*.go' -newer "$ROOT_DIR/backend/server"`).

- [ ] **Step 4: Jalankan seluruh test backend & build binary**

Run: `cd backend && go test ./... -v && go build -o server main.go`
Expected: Seluruh test PASS dan `backend/server` selesai di-build.

- [ ] **Step 5: Commit**

```bash
git add backend dev.sh
git commit -m "feat(backend): persist DIKERJAKAN lifecycle, brief cancel, preloads, and layanan moderation"
```

---

### Task 2: API Client, Offline Fallback Parity (11 Tabel + `RequireVerified`), & Komponen Bersama Nilai Wah

**Files:**
- Modify: `frontend/src/lib/api-client.ts`, `frontend/src/lib/api-client.test.ts`
- Modify: `frontend/src/lib/showcase-fallback.ts`, `frontend/src/lib/showcase-fallback.test.ts`
- Modify: `frontend/src/lib/saw/agreement.ts`
- Create: `frontend/src/lib/saw/agreement.test.ts`
- Create: `frontend/src/components/orders/OrderTimeline.tsx`
- Create: `frontend/src/components/orders/AgreementPrintModal.tsx`

**Interfaces:**
- Produces:
  - `api-client.ts`:
    - Tambah `ApiAdminPermintaanStats` (`{ totalBrief: number; paketLangsung: number; selesai: number }`) dan `permintaanStats?: ApiAdminPermintaanStats` pada `ApiAdminDashboard`.
    - Tambah `getKreatorPenawaran(token: string): Promise<ApiPenawaranJasa[]>`, `cancelUmkmPermintaan(id: string)` helper tipe, dan perbarui `ApiPermintaanJasa.status` untuk menyertakan `"DIKERJAKAN"`.
    - Catatan urutan build: ekspor fungsi/tipe legacy di `api-client.ts` yang masih dipakai halaman lama dipertahankan sementara hingga pemanggilnya selesai dimigrasi, lalu dihapus total pada Task 5.
  - `agreement.ts`:
    - Tambah `resolveAgreedTerms(order: ApiPermintaanJasa): { hargaDisepakati: number; estimasiHari: number; judulKerja: string; deliverables: string; revisiLabel: string }` (mengambil dari `Penawaran` berstatus `"DITERIMA"` jika `BRIEF`, atau `Layanan` jika `PAKET_LANGSUNG`, lalu fallback ke `anggaranMaks`/`tenggatHari`).
    - Tambah `buildOrderWhatsAppMessage(order: ApiPermintaanJasa, partnerRole: "UMKM" | "KREATOR"): string`.
  - `OrderTimeline` (`frontend/src/components/orders/OrderTimeline.tsx`): menerima `{ status: string; tipe?: string }` dan merender 3 tahap progres visual.
  - `AgreementPrintModal` (`frontend/src/components/orders/AgreementPrintModal.tsx`): menerima `{ open: boolean; onClose: () => void; order: ApiPermintaanJasa; viewerRole: "UMKM" | "KREATOR" }` untuk pratinjau & `window.print()` MoU 1-halaman.

- [ ] **Step 1: Tulis test gagal untuk `agreement.test.ts`, `api-client.test.ts`, & `showcase-fallback.test.ts`**
  - `agreement.test.ts`: uji `resolveAgreedTerms` memprioritaskan `hargaTawaran`/`estimasiHari` proposal `"DITERIMA"` untuk `BRIEF`, dan `Layanan` untuk `PAKET_LANGSUNG`.
  - `api-client.test.ts`: ganti endpoint tes ke `/jasa`, tambahkan tes `getKreatorPenawaran` memanggil `/kreator/penawaran`.
  - `showcase-fallback.test.ts`: uji `GET /jasa`, `GET /jasa/kreator/:id`, `POST /umkm/permintaan-jasa` (`PAKET_LANGSUNG`), `PATCH /umkm/permintaan-jasa/:id/batal`, `PATCH /kreator/permintaan/:id/tanggapan` (`TERIMA` → `DIKERJAKAN`, `TOLAK` pada `PAKET_LANGSUNG` → `BATAL`), `PATCH /admin/verifikasi` target `LAYANAN`, dan akun `MENUNGGU` mendapat status `403` pada rute `/umkm/*` & `/kreator/*`.

- [ ] **Step 2: Jalankan test untuk verifikasi gagal**

Run: `npm --prefix frontend test -- src/lib/api-client.test.ts src/lib/showcase-fallback.test.ts src/lib/saw/agreement.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementasikan pembaruan `api-client.ts`, `showcase-fallback.ts`, `agreement.ts`, `OrderTimeline.tsx`, dan `AgreementPrintModal.tsx`**
  - Selaraskan `showcase-fallback.ts` menjadi 11 tabel bersih (hapus seluruh state/route `produk`, `suppliers`, `stok`, `logs`, `/etalase`, `/saw/commit`) dengan data demo identik `prisma/seed.ts` (5 lokasi Semarang, kategori `UMKM` & `KREATOR`, kreator terverifikasi + pending, paket layanan, brief terbuka, proposal, pesanan `PAKET_LANGSUNG`, dan `HistoriKerja`) serta `verifyShowcaseRole` yang mengecek `statusVerifikasi === "TERVERIFIKASI"`.
  - Tambahkan kontrak baru (`getKreatorPenawaran`, `ApiAdminPermintaanStats`, status `"DIKERJAKAN"`) di `api-client.ts` sambil menjaga ekspor legacy sementara sampai seluruh halaman pemanggilnya selesai diganti di Task 3–5.
  - Implementasikan `resolveAgreedTerms`, `buildOrderWhatsAppMessage`, `OrderTimeline.tsx`, dan `AgreementPrintModal.tsx`.

- [ ] **Step 4: Jalankan test & lint**

Run: `npm --prefix frontend test -- src/lib/api-client.test.ts src/lib/showcase-fallback.test.ts src/lib/saw/agreement.test.ts && npm --prefix frontend run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/lib frontend/src/components/orders
git commit -m "feat(frontend): sync 11-table showcase fallback, agreement helper, and order timeline/MoU components"
```

---

### Task 3: Workspace Pembeli `UMKM` (`/umkm`, `/umkm/brief*`, `/umkm/profil`) + Explainable SAW + Cleanup Legacy UMKM

**Files:**
- Modify: `frontend/src/app/umkm/page.tsx`
- Create: `frontend/src/app/umkm/brief/page.tsx`
- Create: `frontend/src/app/umkm/brief/baru/page.tsx`
- Create: `frontend/src/app/umkm/brief/[id]/page.tsx`
- Create: `frontend/src/app/umkm/profil/page.tsx`
- Create: `frontend/src/components/umkm/UmkmOrdersClient.tsx`
- Create: `frontend/src/components/umkm/UmkmBriefListClient.tsx`
- Create: `frontend/src/components/umkm/UmkmBriefCreateClient.tsx`
- Create: `frontend/src/components/umkm/UmkmBriefDetailClient.tsx`
- Create: `frontend/src/components/umkm/BriefSawExplorer.tsx`
- Create: `frontend/src/components/umkm/UmkmProfilFormClient.tsx`
- Delete: `frontend/src/app/umkm/etalase/`, `frontend/src/app/umkm/stok/`, `frontend/src/app/umkm/supplier/`, `frontend/src/app/umkm/riwayat/`, `frontend/src/app/umkm/kreator/`, `frontend/src/components/operations/`, `frontend/src/components/history/`, `frontend/src/components/themes/`, `frontend/src/components/umkm/UmkmEtalaseManager.tsx`, `frontend/src/components/umkm/UmkmCockpitClient.tsx`, `frontend/src/components/kreator/CreatorBriefWizard.tsx`, `frontend/src/components/kreator/BriefProposalsPanel.tsx`, `frontend/src/components/saw/SawDecisionStudio.tsx`

**Interfaces:**
- Consumes: `requireUmkmWorkspace`, `getUmkmDashboard`, `getUmkmPermintaanList`, `getPermintaanDetail`, `getBriefPenawaran`, `getPublicKategori`, `getPublicLokasi`, `rankJasaSmart`, `evaluateSaw`, `analyzeSawSensitivity`, `SawRadarComparison`, `SawMatrixTable`, `ScoreRing`, `OrderTimeline`, `AgreementPrintModal`, `ImageUploadInput`.
- Produces:
  - `/umkm`: `UmkmOrdersClient` menampilkan 3 metrik ringkasan (`briefTerbuka`, `pesananBerjalan`, `pesananSelesai`), daftar pesanan (`PAKET_LANGSUNG` & `BRIEF`), `OrderTimeline`, tombol WA, tombol **Cetak MoU**, tombol **Batalkan Brief** (`MENINJAU`), dan modal **Tandai Selesai & Beri Rating**.
  - `/umkm/brief`: `UmkmBriefListClient` dengan filter tipe/status + tautan ke `/umkm/brief/baru` dan `/umkm/brief/[id]`.
  - `/umkm/brief/baru`: `UmkmBriefCreateClient` mendukung praisi query (`?kategori=`, `?anggaran=`, `?tenggat=`) dan 4 template cepat.
  - `/umkm/brief/[id]`: `UmkmBriefDetailClient` + `BriefSawExplorer`:
    - Mode Ringkas (`rankJasaSmart` + alasan keunggulan dalam bahasa awam + `ScoreRing`) dan Mode Analisis Transparan SAW (`evaluateSaw` + `analyzeSawSensitivity` + `SawRadarComparison` + `SawMatrixTable` + slider bobot *Harga*, *Estimasi Hari*, *Rating*).
    - Seluruh proposal masuk ditandai `eligible: true` dengan lencana peringatan bila `hargaTawaran > anggaranMaks` atau `estimasiHari > tenggatHari`.
  - `/umkm/profil`: `UmkmProfilFormClient` mengedit profil usaha via `PATCH /api/v1/umkm/profil`.

- [ ] **Step 1: Tulis unit test helper adapter SAW pelamar brief di `frontend/src/components/umkm/brief-saw-adapter.ts` & `brief-saw-adapter.test.ts`**

Tulis tes `mapProposalsToSawAlternatives` dan `buildPlainWinnerSummary` untuk memverifikasi:
1. Seluruh penawaran selalu `eligible: true` bahkan saat `hargaTawaran > anggaranMaks` (hanya menyetel flag peringatan `overBudget` / `overDeadline`).
2. `buildPlainWinnerSummary` menghasilkan kalimat alasan yang sesuai keunggulan terbesar kandidat #1.

- [ ] **Step 2: Jalankan test untuk verifikasi gagal**

Run: `npm --prefix frontend test -- src/components/umkm/brief-saw-adapter.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementasikan adapter, seluruh halaman `/umkm/*`, komponen client UMKM, dan hapus halaman/komponen legacy UMKM**
  - Cek panduan `frontend/node_modules/next/dist/docs/` terlebih dahulu sebelum menulis Server Component `app/umkm/*`.
  - Implementasikan seluruh file Create & Modify di atas, lalu hapus seluruh rute & komponen legacy yang terdaftar di `Delete:`.

- [ ] **Step 4: Verifikasi build, lint, dan test**

Run: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`
Expected: Seluruh test, lint, dan build PASS tanpa tautan rusak.

- [ ] **Step 5: Commit**

```bash
git add frontend
git commit -m "feat(frontend): rebuild UMKM workspace with 2-mode Explainable SAW, MoU, and remove legacy UMKM routes"
```

---

### Task 4: Workspace Penjual `KREATOR` (4 Halaman Terpisah) & Pembersihan `KreatorWorkspaceClient`

**Files:**
- Create: `frontend/src/app/kreator/layout.tsx`
- Modify: `frontend/src/app/kreator/page.tsx`
- Create: `frontend/src/app/kreator/layanan/page.tsx`
- Create: `frontend/src/app/kreator/brief/page.tsx`
- Create: `frontend/src/app/kreator/profil/page.tsx`
- Create: `frontend/src/components/kreator/KreatorOrdersClient.tsx`
- Create: `frontend/src/components/kreator/KreatorGigsClient.tsx`
- Create: `frontend/src/components/kreator/KreatorOpenBriefsClient.tsx`
- Create: `frontend/src/components/kreator/KreatorProfileClient.tsx`
- Delete: `frontend/src/components/kreator/KreatorWorkspaceClient.tsx`, `frontend/src/components/kreator/KreatorDirectoryClient.tsx`

**Interfaces:**
- Consumes: `requireKreatorWorkspace`, `AppShell`, `getKreatorDashboard`, `getKreatorLayanan`, `getOpenBriefsForKreator`, `getKreatorPenawaran`, `getPublicKategori`, `getPublicLokasi`, `OrderTimeline`, `AgreementPrintModal`, `ImageUploadInput`.
- Produces:
  - `kreator/layout.tsx`: menjaga akses seluruh `/kreator/*` lewat `requireKreatorWorkspace()` dan merender `<AppShell user={session}>`.
  - `/kreator`: `KreatorOrdersClient` menampilkan ringkasan KPI, daftar pesanan masuk (`DIPILIH` → tombol **Konfirmasi Kerjakan** & **Tolak**, `DIKERJAKAN` → tombol **WhatsApp** & **Cetak MoU**, `SELESAI`/`BATAL`), dan panel **Radar Peluang Kecamatan** (`opportunityRadar`) + riwayat ulasan.
  - `/kreator/layanan`: `KreatorGigsClient` CRUD paket jasa (`/api/v1/kreator/layanan`).
  - `/kreator/brief`: `KreatorOpenBriefsClient` filter brief terbuka + kirim proposal (`/api/v1/kreator/penawaran`) + tab **Riwayat Lamaran Saya**.
  - `/kreator/profil`: `KreatorProfileClient` form profil studio + manajemen portofolio dengan `ImageUploadInput`.

- [ ] **Step 1: Cek ulang routing & layout `AppShell` dan buat `kreator/layout.tsx`**
  - Pastikan `kreator/layout.tsx` membungkus `<Suspense>` di dalam `<AppShell>` atau memanggil `requireKreatorWorkspace()` sesuai aturan `cacheComponents: true` di Next.js 16 (cek `frontend/node_modules/next/dist/docs/`).

- [ ] **Step 2: Implementasikan 4 halaman `/kreator/*` beserta komponen client-nya dan hapus `KreatorWorkspaceClient.tsx` & `KreatorDirectoryClient.tsx`**
  - Pastikan `actionHref` pada `WorkspaceGreetingBanner` di `/kreator` mengarah ke `/jasa/${kreator.id}` (*Lihat Profil Publik*), bukan `/kreator-lokal`.

- [ ] **Step 3: Verifikasi build, lint, dan test**

Run: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`
Expected: PASS penuh.

- [ ] **Step 4: Commit**

```bash
git add frontend
git commit -m "feat(frontend): split Kreator seller workspace into 4 isolated pages and clean legacy kreator files"
```

---

### Task 5: Panel Admin Moderasi Jasa, Pembersihan Auth/Onboarding/Legal, & Hapus Sisa Legacy `lib/`

**Files:**
- Modify: `frontend/src/app/admin/page.tsx`, `frontend/src/components/admin/AdminPanelClient.tsx`
- Modify: `frontend/src/components/auth/AuthClient.tsx`, `frontend/src/components/auth/VerificationOnboardingClient.tsx`
- Modify: `frontend/src/app/not-found.tsx`, `frontend/src/app/robots.ts`, `frontend/src/app/privasi/page.tsx`, `frontend/src/app/ketentuan/page.tsx`
- Modify: `frontend/src/lib/api-client.ts`, `frontend/src/lib/api-client.test.ts`
- Delete: `frontend/src/lib/wa-bag-store.ts`, `frontend/src/lib/wa-bag-store.test.ts`, `frontend/src/lib/whatsapp-order.ts`, `frontend/src/lib/whatsapp-order.test.ts`, `frontend/src/lib/storefront-themes.ts`, `frontend/src/lib/storefront-themes.test.ts`, `frontend/src/lib/open-hours.ts`, `frontend/src/lib/open-hours.test.ts`, `frontend/src/lib/saw/health.ts`, `frontend/src/lib/saw/health.test.ts`

**Interfaces:**
- Produces:
  - `AdminPanelClient` menerima `layananList: AdminLayananItem[]` dan `permintaanStats` (menggantikan `produkList`); tab kedua adalah **Moderasi Paket Jasa** dengan aksi `PATCH /api/v1/admin/verifikasi` (`target: "LAYANAN"`, `status: "AKTIF" | "NONAKTIF"`); tautan kreator terverifikasi menuju `/jasa/${k.id}`; tautan UMKM ke `/etalase/...` dihapus.
  - `AuthClient`: kartu demo 3 peran diperbarui tanpa referensi *"10 paket tema toko"* / *"Pemasok SAW"* / *"Moderasi produk"*, serta menambahkan strip ringkas **Skenario Uji Juri 3 Menit** yang menyelaraskan alur `UMKM → Kreator → Admin`.
  - `VerificationOnboardingClient`: `PREP_ITEMS.UMKM` disesuaikan ke persiapan brief & foto usaha; tautan `/etalase` diganti `/jasa`.
  - `api-client.ts`: bersih total dari tipe dan fungsi legacy.

- [ ] **Step 1: Perbarui `admin/page.tsx` dan `AdminPanelClient.tsx`**
  - Ganti `produkList` dengan `layananList` yang dipetakan dari `data.kreators.flatMap(...)`, perbarui 4 KPI `SparklineKpiCard`, dan hubungkan tombol moderasi layanan ke `PATCH /api/admin/verifikasi` target `"LAYANAN"`.

- [ ] **Step 2: Perbarui `AuthClient.tsx`, `VerificationOnboardingClient.tsx`, `not-found.tsx`, `robots.ts`, `privasi/page.tsx`, dan `ketentuan/page.tsx`**
  - Selaraskan seluruh teks & tautan ke alur jasa UMKM–Kreator 0% komisi.

- [ ] **Step 3: Bersihkan `api-client.ts` dan hapus seluruh utilitas/test legacy di `frontend/src/lib/`**
  - Jalankan grep di seluruh `frontend/src`: `rg -n "/etalase|/umkm/etalase|/umkm/stok|/umkm/supplier|/umkm/riwayat|/umkm/kreator|/kreator-lokal" frontend/src` dan pastikan hasil **0 baris**.

- [ ] **Step 4: Verifikasi build, lint, dan test**

Run: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`
Expected: PASS bersih dan grep tautan mati menghasilkan exit code 1 (kosong).

- [ ] **Step 5: Commit**

```bash
git add frontend
git commit -m "refactor(frontend): modernize admin gig moderation, auth/onboarding copy, and purge legacy libs"
```

---

### Task 6: Fitur Nilai Wah Publik (Diagnosa Kesiapan, Slider Sebelum/Sesudah, Top-3 SAW Katalog, Peta Klaster Dampak, & Gating `/jasa/[id]`)

**Files:**
- Create: `frontend/src/lib/saw/readiness-quiz.ts`, `frontend/src/lib/saw/readiness-quiz.test.ts`
- Create: `frontend/src/components/jasa/VisualReadinessQuiz.tsx`
- Create: `frontend/src/components/impact/ImpactDashboardClient.tsx`
- Modify: `frontend/src/app/page.tsx`
- Modify: `frontend/src/app/jasa/page.tsx`, `frontend/src/components/jasa/JasaCatalogClient.tsx`
- Modify: `frontend/src/app/jasa/[id]/page.tsx`, `frontend/src/components/jasa/KreatorDetailClient.tsx`
- Modify: `frontend/src/app/dampak/page.tsx`

**Interfaces:**
- Consumes: `BeforeAfterSlider`, `LocalClusterMap`, `SmoothSplineAreaChart`, `ScoreRing`, `SawRadarComparison`, `SawMatrixTable`, `DialogModal`, `evaluateSaw`, `downloadCsvFile`, `getMe`.
- Produces:
  - `computeReadinessScore(input: ReadinessQuizInput): ReadinessQuizResult` (fungsi murni di `frontend/src/lib/saw/readiness-quiz.ts` tanpa impor React/DOM agar teruji di Vitest node) menghasilkan `scorePercent` (`0..100`), `recommendedKategoriSlug`, `recommendedKategoriNama`, `maxHarga`, `tenggatHari`, dan `headline`.
  - `VisualReadinessQuiz({ userRole: UserRole | null })`: CTA *"Buat Brief Otomatis"* hanya tampil untuk `UMKM` (tamu diarahkan ke `/daftar?peran=UMKM`; `KREATOR`/`ADMIN` tidak melihat CTA brief pembeli).
  - `JasaCatalogClient`: menerima `userRole: UserRole | null`, menampilkan `ScoreRing` + ringkasan keunggulan pada mode *Urutkan Paling Cocok*, serta tombol **"Bandingkan Top 3 (SAW)"** membuka modal `SawRadarComparison` + `SawMatrixTable`.
  - `/jasa/[id]/page.tsx` & `KreatorDetailClient`: saat `session?.peran === "UMKM"`, memanggil `getMe(token)` untuk meneruskan `isVerified: boolean`. Jika `!isVerified`, kotak pesan diganti pesan status kurasi + tombol `/menunggu-verifikasi`. Klik gambar portofolio membuka lightbox `DialogModal`.
  - `ImpactDashboardClient`: menampilkan `LocalClusterMap`, `SmoothSplineAreaChart`, `BeforeAfterSlider`, tabel direktori ringkas, dan tombol **Unduh CSV** (`downloadCsvFile`) + **Cetak Laporan PDF** (`window.print()`).

- [ ] **Step 1: Tulis unit test di `frontend/src/lib/saw/readiness-quiz.test.ts`**
  - Uji `computeReadinessScore` menghasilkan `recommendedKategoriSlug === "foto-produk"` saat foto masih seadanya dan skor kesiapan proporsional (0–100) serta nilai anggaran/tenggat valid.

- [ ] **Step 2: Jalankan test untuk verifikasi gagal**

Run: `npm --prefix frontend test -- src/lib/saw/readiness-quiz.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementasikan `VisualReadinessQuiz`, pasang `BeforeAfterSlider` di `/` & `/dampak`, lengkapi `JasaCatalogClient`, gating & lightbox di `/jasa/[id]`, dan `ImpactDashboardClient`**

- [ ] **Step 4: Verifikasi build, lint, dan test**

Run: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`
Expected: PASS penuh.

- [ ] **Step 5: Commit**

```bash
git add frontend
git commit -m "feat(frontend): add Visual Readiness Quiz, Before/After showcase, Top-3 SAW compare, cluster map, and verification gating"
```

---

### Task 7: Optimasi `<Image>`, Pembaruan `README.md` + `DESIGN.md`, & Verifikasi End-to-End Produksi

**Files:**
- Modify: `frontend/src/app/page.tsx`, `frontend/src/components/jasa/JasaCatalogClient.tsx`, `frontend/src/components/jasa/KreatorDetailClient.tsx`
- Modify: `README.md`, `DESIGN.md`

**Interfaces:**
- Produces:
  - Penggantian `<img>` menjadi `<Image>` Next.js dengan `fill` + `sizes` responsif pada kartu paket jasa, hero beranda, dan portofolio di `/jasa/[id]` (menghapus komentar `eslint-disable-next-line @next/next/no-img-element`).
  - `README.md` dan `DESIGN.md` selaras 100% dengan skema 11 tabel, akun demo (`andi@kopisenja.id`, `rina@studiokarsa.id`, `tara@taraaksara.id`, `admin@pasarlokal.id`), daftar fitur nilai wah, dan panduan skrip video demo 3 menit.

- [ ] **Step 1: Ganti `<img>` menjadi `<Image>` di `page.tsx`, `JasaCatalogClient.tsx`, dan `KreatorDetailClient.tsx`**
  - Pastikan parent container `relative` dengan dimensi eksplisit (`h-40`/`h-44`) dan `unoptimized` hanya jika path eksternal non-domain (untuk aset lokal `/images/*` dan `/uploads/*`, gunakan `next/image` atau `unoptimized={src.startsWith("/uploads/")}` agar rewrite `/uploads/*` aman di mode dev/prod).

- [ ] **Step 2: Perbarui `README.md` dan `DESIGN.md`**
  - Dokumentasikan 11 tabel, seluruh rute publik & 3 workspace, 7 fitur nilai wah, serta alur demo 3 menit untuk juri.

- [ ] **Step 3: Jalankan verifikasi penuh CI lokal (Backend + Frontend + Grep audit)**
  - Run: `cd backend && go test ./... && go build -o server main.go`
  - Run: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`
  - Run: `rg -n "/etalase|/umkm/etalase|/umkm/stok|/umkm/supplier|/umkm/riwayat|/umkm/kreator|/kreator-lokal" frontend/src README.md DESIGN.md || echo "CLEAN"`
  - Expected: Semua test/lint/build PASS dan audit grep menampilkan `"CLEAN"`.

- [ ] **Step 4: Uji smoke test fullstack lokal dengan `./dev.sh`**
  - Jalankan `./dev.sh` (PostgreSQL + Go Fiber + Next.js), verifikasi login 3 peran demo (`/masuk`), pesan paket langsung, buat & nilai brief dengan SAW 2-mode, terima pesanan di `/kreator`, kurasi & moderasi layanan di `/admin`, serta cek `/dampak`.

- [ ] **Step 5: Commit**

```bash
git add frontend README.md DESIGN.md
git commit -m "chore: optimize images with next/image, update docs to 11-table architecture, and verify fullstack build"
```
