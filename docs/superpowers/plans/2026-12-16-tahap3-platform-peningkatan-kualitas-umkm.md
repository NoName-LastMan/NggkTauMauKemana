# Tahap 3: Rencana Lengkap Platform Peningkatan Kualitas UMKM Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menjadikan **Pasar Lokal Pintar** platform utuh dan terpadu untuk **meningkatkan kualitas UMKM** — mulai dari diagnosa kesiapan visual usaha, bukti transformasi *Sebelum vs Sesudah*, pemilihan kreator berbasis *Explainable SAW* di katalog publik & brief, pengalaman pemesanan yang aman dan terverifikasi, hingga dashboard dampak kualitas ekosistem SDG 8 siap ekspor.

**Architecture:** Berdiri di atas fondasi Tahap 1 (`248e210`) dan Tahap 2 (`8aacbde`) yang sudah lulus build dan tes (11 tabel PostgreSQL tanpa migrasi tambahan, REST API Go Fiber terisolasi peran, serta 27 rute App Router Next.js 16.4). Seluruh modul Tahap 3 mengaktifkan aset visual & algoritmik yang sudah ada di repo (`BeforeAfterSlider`, `LocalClusterMap`, `SmoothSplineAreaChart`, `CircularFocusMeter`, `SawRadarComparison`, `SawMatrixTable`, `ScoreRing`, `evaluateSaw`, `downloadCsvFile`) ditambah 1 mesin diagnosa murni sisi klien (`readiness-quiz.ts`) agar nol risiko regresi database dan 100% siap demo online maupun offline fallback.

**Tech Stack:** Next.js 16.4.6 (`cacheComponents: true`, `connection()`, `next/image`), React 19.3, TypeScript 5, Tailwind CSS v4, Motion 14, Phosphor Icons, Vitest, ESLint 9, Go Fiber v2.

**Spec / Acuan:**
- [DOKUMEN_PRODUK_DAN_FITUR.md](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/docs/DOKUMEN_PRODUK_DAN_FITUR.md)
- [2026-12-16-pematangan-dan-nilai-wah-design.md](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/docs/superpowers/specs/2026-12-16-pematangan-dan-nilai-wah-design.md)
- `Rulebook Web Application Techcomfest 2027.pdf` — Sub-Tema 2 (*Economy & Digital Empowerment*), batas pengumpulan **18 Desember 2026 pukul 23.59 WIB**.

---

## Global Constraints

- **Nol Perubahan Skema Database:** Tetap menggunakan 11 tabel inti di `prisma/schema.prisma`.
- **Nol Angka Fiktif:** Seluruh metrik kesiapan UMKM, statistik dampak `/dampak`, dan peringkat SAW harus dihitung deterministik dari data nyata database / input pengguna.
- **Isolasi Peran & Verifikasi Ketat:** CTA pemesanan/brief (`/umkm/brief/baru`, form pesan `/jasa/[id]`) wajib menyesuaikan peran (`UMKM` vs tamu vs `KREATOR`/`ADMIN`) dan status verifikasi (`TERVERIFIKASI` vs `MENUNGGU`/`DITOLAK`).
- **Next.js 16 Compliance (`AGENTS.md`):** Semua pembacaan `getSession()`/`getMe()` di Server Component berada di dalam batas `<Suspense>` dengan `connection()`.
- **Verifikasi Wajib per Task:** `npm --prefix frontend test`, `npm --prefix frontend run lint`, dan `npm --prefix frontend run build` lulus bersih tanpa warning/error baru.

## Review Focus

1. **Akun `UMKM` berstatus `MENUNGGU`/`DITOLAK` di `/jasa/[id]`:** Tidak boleh melihat form pemesanan aktif yang memicu error `403`; wajib melihat panel status kurasi dan tautan `/menunggu-verifikasi`.
2. **Kebocoran CTA pembeli ke `KREATOR`/`ADMIN`:** `VisualReadinessQuiz` (di `/` dan `/jasa`) serta empty-state `JasaCatalogClient` tidak boleh menampilkan tombol `/umkm/brief/baru` kepada akun `KREATOR` atau `ADMIN`.
3. **Modal "Bandingkan Top 3 (SAW)" di `/jasa` saat hasil filter `< 2` paket:** Tombol perbandingan harus nonaktif/disembunyikan atau menampilkan pesan informatif, bukan grafik radar pecah.
4. **Kompatibilitas `next/image` untuk gambar unggahan `/uploads/*`:** Gunakan `unoptimized={src.startsWith("/uploads/")}` agar gambar hasil upload lokal dari backend Go tidak gagal saat Next.js image optimizer berjalan di dev/prod.
5. **Sinkronisasi dokumentasi GitHub (`README.md`, `DESIGN.md`):** Nol referensi ke fitur legacy (`/etalase`, supplier, stok, `/kreator-lokal`) agar konsisten saat juri meninjau repositori GitHub.

---

## Arsitektur Perjalanan Peningkatan Kualitas UMKM (*End-to-End Quality Journey*)

Seluruh modul Tahap 3 dirancang sebagai **6 tahap perjalanan utuh** yang dapat didemonstrasikan dalam 3 menit di depan juri:

1. **Diagnosa (`VisualReadinessQuiz` di `/` & `/jasa`):** UMKM mengecek skor kualitas visual usahanya dalam 30 detik (Foto Produk, Logo & Kemasan, Konten Promosi, Katalog Digital) → mendapat *Level Usaha* + rekomendasi jasa prioritas.
2. **Bukti Nyata (`BeforeAfterSlider` di `/` & `/dampak`):** Pengunjung menggeser perbandingan langsung foto & kemasan UMKM *Sebelum vs Sesudah* kolaborasi dengan kreator lokal.
3. **Pemilihan Objektif (`JasaCatalogClient` Top-3 SAW & `BriefSawExplorer`):** UMKM membandingkan paket jasa atau pelamar brief dengan *Smart Sort*, `ScoreRing`, alasan singkat ramah awam, dan modal **Radar + Matriks Normalisasi SAW**.
4. **Pemesanan Aman & Profesional (`/jasa/[id]` Lightbox + Gating Verifikasi + MoU 1-Halaman):** UMKM melihat portofolio penuh via lightbox, memesan paket (khusus UMKM terverifikasi), dan mendapat draf WA + MoU 1-halaman 0% komisi.
5. **Pelacakan Kemajuan Usaha (`CircularFocusMeter` di `/umkm`):** Pemilik UMKM memantau *Indeks Progres Naik Level* usahanya berdasarkan profil, brief/pesanan, dan kolaborasi selesai nyata.
6. **Transparansi Dampak Daerah (`/dampak` Peta Klaster + Grafik + Ekspor CSV/PDF):** Publik dan kurator melihat peta sebaran 5 kecamatan Semarang, grafik rasio UMKM vs Kreator, dan mengunduh laporan dampak SDG 8.

---

## File Structure Overview

- **Task 3.1 — Audit Kesiapan Kualitas UMKM:**
  - Create: `frontend/src/lib/saw/readiness-quiz.ts`, `frontend/src/lib/saw/readiness-quiz.test.ts`, `frontend/src/components/jasa/VisualReadinessQuiz.tsx`
  - Modify: `frontend/src/app/page.tsx`, `frontend/src/app/jasa/page.tsx`
- **Task 3.2 — Galeri Transformasi Sebelum vs Sesudah:**
  - Create: `frontend/src/components/jasa/TransformationShowcase.tsx`
  - Modify: `frontend/src/app/page.tsx`
- **Task 3.3 — Katalog Jasa Pintar + Modal Bandingkan Top 3 (SAW):**
  - Modify: `frontend/src/components/jasa/JasaCatalogClient.tsx`, `frontend/src/app/jasa/page.tsx`
- **Task 3.4 — Detail Kreator: Gating Verifikasi + Lightbox Portofolio + Jaminan 0%:**
  - Modify: `frontend/src/app/jasa/[id]/page.tsx`, `frontend/src/components/jasa/KreatorDetailClient.tsx`
- **Task 3.5 — Dashboard Dampak Eksekutif SDG 8 (`/dampak`):**
  - Create: `frontend/src/components/impact/ImpactDashboardClient.tsx`
  - Modify: `frontend/src/app/dampak/page.tsx`
- **Task 3.6 — Indeks Progres Naik Level di `/umkm`, Optimasi `<Image>`, & Dokumentasi Final:**
  - Modify: `frontend/src/app/umkm/page.tsx`, `frontend/src/app/page.tsx`, `frontend/src/components/jasa/JasaCatalogClient.tsx`, `frontend/src/components/jasa/KreatorDetailClient.tsx`, `README.md`, `DESIGN.md`

---

### Task 3.1: Mesin Diagnosa "Cek Kesiapan Naik Level UMKM" (30 Detik)

**Files:**
- Create: `frontend/src/lib/saw/readiness-quiz.ts`
- Create: `frontend/src/lib/saw/readiness-quiz.test.ts`
- Create: `frontend/src/components/jasa/VisualReadinessQuiz.tsx`
- Modify: `frontend/src/app/page.tsx`
- Modify: `frontend/src/app/jasa/page.tsx`

**Interfaces:**
- Produces:
  - `ReadinessQuizInput`: `{ foto: "seadanya" | "cukup" | "profesional"; kemasan: "polos" | "stiker" | "bermerek"; konten: "jarang" | "kadang" | "rutin"; katalog: "belum" | "chat" | "rapi"; anggaran: number; tenggatHari: number }`
  - `ReadinessQuizResult`: `{ scorePercent: number; levelLabel: "Rintisan" | "Berkembang" | "Siap Bersaing"; recommendedKategoriSlug: string; recommendedKategoriNama: string; maxHarga: number; tenggatHari: number; headline: string; nextSteps: string[] }`
  - `computeReadinessScore(input: ReadinessQuizInput): ReadinessQuizResult` (fungsi murni di `readiness-quiz.ts`, tanpa impor React/DOM).
  - `VisualReadinessQuiz({ userRole: UserRole | null; compact?: boolean })`:
    - CTA 1 (semua pengunjung): *"Lihat Paket Jasa yang Cocok"* → `/jasa?kategori=${slug}&maxHarga=${maxHarga}`.
    - CTA 2 (adaptif peran):
      - `userRole === "UMKM"` → *"Buat Brief Otomatis"* (`/umkm/brief/baru?kategori=${slug}&anggaran=${maxHarga}&tenggat=${tenggatHari}`)
      - `userRole === null` → *"Daftar UMKM untuk Buat Brief"* (`/daftar?peran=UMKM`)
      - `userRole === "KREATOR" | "ADMIN"` → tidak menampilkan CTA brief pembeli.

- [ ] **Step 1: Tulis unit test gagal di `frontend/src/lib/saw/readiness-quiz.test.ts`**
  - Uji kondisi `foto: "seadanya"`, `kemasan: "polos"` memprioritaskan `foto-produk` dengan `scorePercent <= 35` dan `levelLabel === "Rintisan"`.
  - Uji kondisi semua baik menghasilkan `scorePercent >= 85` dan `levelLabel === "Siap Bersaing"`.
  - Uji kondisi foto sudah profesional tetapi kemasan masih polos merekomendasikan `desain-logo-kemasan`.

- [ ] **Step 2: Jalankan Vitest untuk verifikasi gagal**

Run: `npm --prefix frontend test -- src/lib/saw/readiness-quiz.test.ts`
Expected: FAIL karena file belum ada.

- [ ] **Step 3: Implementasikan `readiness-quiz.ts` dan komponen interaktif `VisualReadinessQuiz.tsx`, lalu pasang di `/` dan `/jasa`**

- [ ] **Step 4: Verifikasi test & lint**

Run: `npm --prefix frontend test -- src/lib/saw/readiness-quiz.test.ts && npm --prefix frontend run lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/lib/saw/readiness-quiz.ts frontend/src/lib/saw/readiness-quiz.test.ts frontend/src/components/jasa/VisualReadinessQuiz.tsx frontend/src/app/page.tsx frontend/src/app/jasa/page.tsx
git commit -m "feat(frontend): add 30-second UMKM Visual Readiness Quiz with role-aware CTAs"
```

---

### Task 3.2: Galeri Transformasi "Sebelum vs Sesudah" & Studi Kasus Naik Level

**Files:**
- Create: `frontend/src/components/jasa/TransformationShowcase.tsx`
- Modify: `frontend/src/app/page.tsx`

**Interfaces:**
- Consumes: `BeforeAfterSlider` (`frontend/src/components/ui/BeforeAfterSlider.tsx`).
- Produces:
  - `TransformationShowcase`: menampilkan 2 studi kasus nyata berdampingan (atau tab switchable) menggunakan aset lokal yang sudah tersedia:
    1. **Dapur Sambal Bu Sari (Kuliner):** `/images/umkm-sambal-sebelum.jpg` → `/images/umkm-kuliner-sambal.jpg` (*Foto Produk & Pencahayaan Natural*).
    2. **Kedai Kopi & Roti Senja (Kemasan):** `/images/creator-studio-session.jpg` → `/images/creator-packaging-design.jpg` (*Identitas Merek & Kemasan Siap Jual*).
  - Setiap kasus menyertakan 3 poin perubahan kualitas konkret dan tautan langsung ke `/jasa?kategori=...`.

- [ ] **Step 1: Implementasikan `TransformationShowcase.tsx` dan pasang di Beranda (`frontend/src/app/page.tsx`)**
- [ ] **Step 2: Verifikasi lint & build**

Run: `npm --prefix frontend run lint && npm --prefix frontend run build`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/jasa/TransformationShowcase.tsx frontend/src/app/page.tsx
git commit -m "feat(frontend): activate Before/After UMKM transformation showcase on landing page"
```

---

### Task 3.3: Katalog Jasa Pintar (`/jasa`) dengan `ScoreRing`, Alasan Keunggulan, & Modal Bandingkan Top 3 (SAW)

**Files:**
- Modify: `frontend/src/app/jasa/page.tsx`
- Modify: `frontend/src/components/jasa/JasaCatalogClient.tsx`

**Interfaces:**
- Consumes: `ScoreRing`, `SawRadarComparison`, `SawMatrixTable`, `DialogModal`, `evaluateSaw`, `rankJasaSmart`.
- Produces:
  - `JasaCatalogClient` menerima prop `userRole: UserRole | null` dan `initialMaxHarga?: string` (mendukung `?maxHarga=` dari `VisualReadinessQuiz`).
  - Saat mode **"Urutkan Paling Cocok"** aktif:
    - Kartu menampilkan `ScoreRing` mini (`size={44}`) + 1 kalimat alasan keunggulan (*"Unggul pada tarif paling hemat"* / *"Estimasi tercepat"* / *"Rating kreator tertinggi"*).
    - Jika `displayed.length >= 2`, tampilkan tombol **"Bandingkan Top 3 (SAW)"** yang membuka `DialogModal` berisi `SawRadarComparison` dan `SawMatrixTable` untuk 3 paket teratas hasil filter aktif.
  - Empty-state CTA: tampilkan *"Buat Brief Kebutuhan"* (`/umkm/brief/baru`) hanya untuk `userRole === "UMKM"` (tamu diarahkan ke `/daftar?peran=UMKM`; `KREATOR`/`ADMIN` tidak melihat tombol tersebut).

- [ ] **Step 1: Perbarui `frontend/src/app/jasa/page.tsx` untuk membaca `maxHarga` dari `searchParams` dan meneruskan `userRole={session?.peran ?? null}`**
- [ ] **Step 2: Perbarui `frontend/src/components/jasa/JasaCatalogClient.tsx` dengan `ScoreRing`, ringkasan keunggulan, modal Top-3 SAW, dan gating CTA**
- [ ] **Step 3: Verifikasi test, lint, dan build**

Run: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/app/jasa/page.tsx frontend/src/components/jasa/JasaCatalogClient.tsx
git commit -m "feat(frontend): add Top-3 Explainable SAW comparison modal, ScoreRing, and role-aware CTAs to /jasa"
```

---

### Task 3.4: Detail Kreator (`/jasa/[id]`): Gating Verifikasi UMKM, Lightbox Portofolio, & Jaminan Kolaborasi

**Files:**
- Modify: `frontend/src/app/jasa/[id]/page.tsx`
- Modify: `frontend/src/components/jasa/KreatorDetailClient.tsx`

**Interfaces:**
- Consumes: `getMe`, `DialogModal`.
- Produces:
  - `/jasa/[id]/page.tsx`: saat `session?.peran === "UMKM"`, memanggil `getMe(token)` dan meneruskan `isVerified: boolean` (`me?.umkm?.statusVerifikasi === "TERVERIFIKASI"`) serta `verificationStatus` ke `KreatorDetailClient`.
  - `KreatorDetailClient`:
    - Jika `userRole === "UMKM" && !isVerified`, ganti form pemesanan dengan kartu informasi status kurasi (`MENUNGGU`/`DITOLAK`) + tombol ke `/menunggu-verifikasi`.
    - Klik kartu portofolio membuka lightbox `DialogModal` menampilkan gambar beresolusi penuh, judul, ringkasan, tahun karya, dan tombol fokus ke kotak pesan.
    - Tambah daftar ringkas **Jaminan Kolaborasi 0% Komisi** di kotak pesan kanan (deliverables tertulis, jatah revisi jelas, MoU 1-halaman siap cetak setelah dipesan).

- [ ] **Step 1: Perbarui `frontend/src/app/jasa/[id]/page.tsx` dengan pengecekan `getMe(token)` untuk UMKM**
- [ ] **Step 2: Perbarui `frontend/src/components/jasa/KreatorDetailClient.tsx` dengan gating verifikasi, lightbox portofolio, dan ringkasan jaminan**
- [ ] **Step 3: Verifikasi lint & build**

Run: `npm --prefix frontend run lint && npm --prefix frontend run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/app/jasa/[id]/page.tsx frontend/src/components/jasa/KreatorDetailClient.tsx
git commit -m "feat(frontend): enforce UMKM verification gating and add portfolio lightbox on /jasa/[id]"
```

---

### Task 3.5: Dashboard Dampak Eksekutif SDG 8 (`/dampak`) — Peta Klaster, Grafik, Transformasi, & Ekspor CSV/PDF

**Files:**
- Create: `frontend/src/components/impact/ImpactDashboardClient.tsx`
- Modify: `frontend/src/app/dampak/page.tsx`

**Interfaces:**
- Consumes: `LocalClusterMap`, `SmoothSplineAreaChart`, `TransformationShowcase`, `downloadCsvFile` (`frontend/src/lib/csv.ts`), `getDampakStats`, `getPublicLokasi`.
- Produces:
  - `ImpactDashboardClient`:
    - 5 kartu KPI utama (`UMKM Terverifikasi`, `Kreator Lokal`, `Paket Jasa Aktif`, `Kolaborasi Selesai`, `Rata-rata Rating`).
    - Tombol **Unduh Laporan CSV** (`downloadCsvFile("laporan-dampak-pasar-lokal-pintar.csv", ...)`) dan **Cetak / Simpan PDF** (`window.print()`).
    - `LocalClusterMap` untuk 5 kecamatan Semarang yang menghitung jumlah `umkms` & `kreators` terverifikasi per `lokasiId` dari data aktual database.
    - `SmoothSplineAreaChart` perbandingan sebaran UMKM aktif vs Kreator siap per kecamatan.
    - `TransformationShowcase` (*Sebelum vs Sesudah*) dan tabel ringkas mitra terverifikasi.

- [ ] **Step 1: Implementasikan `frontend/src/components/impact/ImpactDashboardClient.tsx`**
- [ ] **Step 2: Perbarui `frontend/src/app/dampak/page.tsx` agar memanggil `getDampakStats()` & `getPublicLokasi()` lalu merender `ImpactDashboardClient`**
- [ ] **Step 3: Verifikasi test, lint, dan build**

Run: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/impact/ImpactDashboardClient.tsx frontend/src/app/dampak/page.tsx
git commit -m "feat(frontend): upgrade /dampak with cluster map, spline chart, before/after showcase, and CSV/PDF export"
```

---

### Task 3.6: Indeks Progres Naik Level di `/umkm`, Optimasi `<Image>`, & Dokumentasi Final GitHub

**Files:**
- Modify: `frontend/src/app/umkm/page.tsx`
- Modify: `frontend/src/app/page.tsx`, `frontend/src/components/jasa/JasaCatalogClient.tsx`, `frontend/src/components/jasa/KreatorDetailClient.tsx`
- Modify: `README.md`, `DESIGN.md`

**Interfaces:**
- Consumes: `CircularFocusMeter` (`frontend/src/components/ui/BentoDashboardWidgets.tsx`).
- Produces:
  - Di `/umkm/page.tsx`: kartu **Indeks Progres Naik Level Usaha** (`CircularFocusMeter`) berdasarkan 3 langkah nyata dari database (1. Profil & Kontak Usaha Lengkap, 2. Sudah Mengajukan Brief / Pesan Paket Jasa, 3. Memiliki Kolaborasi Selesai & Terulas) + tautan aksi langsung ke langkah yang belum selesai.
  - Penggantian `<img>` menjadi `<Image>` Next.js dengan `fill`, `sizes`, dan `unoptimized={src.startsWith("/uploads/")}` pada `page.tsx`, `JasaCatalogClient.tsx`, dan `KreatorDetailClient.tsx`.
  - Pembaruan `README.md` & `DESIGN.md` agar 100% mencerminkan arsitektur 11 tabel, seluruh fitur peningkatan kualitas UMKM, akun demo aktual, dan panduan skrip video demo 3 menit.

- [ ] **Step 1: Tambahkan kartu `CircularFocusMeter` Indeks Progres Naik Level di `frontend/src/app/umkm/page.tsx`**
- [ ] **Step 2: Ganti seluruh `<img>` di `page.tsx`, `JasaCatalogClient.tsx`, dan `KreatorDetailClient.tsx` menjadi `next/image`**
- [ ] **Step 3: Perbarui `README.md` dan `DESIGN.md`**
- [ ] **Step 4: Jalankan audit penuh CI lokal (Backend + Frontend + Grep audit)**
  - Run: `cd backend && go test ./... && go build -o server main.go`
  - Run: `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`
  - Run: `rg -n "/etalase|/umkm/etalase|/umkm/stok|/umkm/supplier|/umkm/riwayat|/umkm/kreator|/kreator-lokal" frontend/src README.md DESIGN.md || echo "CLEAN"`
  - Expected: Semua test, lint, dan build PASS serta grep menampilkan `"CLEAN"`.
- [ ] **Step 5: Commit**

```bash
git add frontend README.md DESIGN.md
git commit -m "feat: add UMKM upgrade progress meter, optimize next/image, and align README/DESIGN docs"
```
