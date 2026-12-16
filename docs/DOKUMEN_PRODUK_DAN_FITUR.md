# Pasar Lokal Pintar — Dokumen Produk, Kejelasan Tujuan, Inventaris Fitur, & Peta Jalan

> **Konteks Kompetisi:** Lomba Web Application **TECHCOMFEST 2027** (UKM PCC Politeknik Negeri Semarang) — Sub-Tema 2: *Economy & Digital Empowerment (UMKM / Ekonomi Kreatif)*, mendukung **SDG 8: *Decent Work and Economic Growth***.  
> **Batas Pengumpulan Karya Babak Penyisihan:** 18 Desember 2026 pukul 23.59 WIB (Web ter-hosting publik, GitHub monorepo, Video demo).  
> **Tanggal Dokumen:** 16 Desember 2026.

---

## 1. Kejelasan Tujuan & Masalah yang Diselesaikan

### 1.1 Masalah Nyata di Lapangan
Banyak pelaku UMKM lokal (kuliner, kopi, wastra, kriya) memiliki produk yang enak dan berkualitas, tetapi **kalah saing secara visual dan kepercayaan digital**:
1. Foto produk masih gelap atau seadanya dari kamera ponsel, kemasan belum memiliki identitas merek/label yang meyakinkan, dan belum ada konten promosi terstruktur.
2. Di sisi lain, **kreator kreatif lokal** (fotografer produk, desainer logo & kemasan, pembuat konten video pendek, desainer katalog digital) di kota yang sama kesulitan menjangkau klien UMKM karena tidak punya kanal yang tepat sasaran dan terpercaya.
3. Ketika UMKM mencoba mencari jasa kreatif secara informal, muncul tiga hambatan: **bingung memilih kreator yang paling cocok** dengan anggaran terbatas, **tidak ada transparansi kualitas & harga**, serta **kesepakatan kerja sering tidak tertulis** sehingga rawan miskomunikasi revisi maupun tenggat.

### 1.2 Identitas & Tujuan Platform (*Pivot Strategis 7 Desember 2026*)
**Pasar Lokal Pintar** sengaja difokuskan ulang (*overhaul* 7 Desember 2026) dari marketplace barang serba ada menjadi satu identitas yang tajam dan terukur:

> **"Membantu UMKM Naik Level Bersama Kreator Kreatif Lokal — Transparan, 0% Komisi, dan Didukung Pengambilan Keputusan Berbasis Data (SAW)."**

Platform ini mempertemukan tiga aktor dengan **batas peran mutlak**:
1. **UMKM (100% Pembeli Jasa):** Mengungkapkan kebutuhan naik level usaha—baik lewat **pesan paket jasa langsung** maupun **buka *brief* kebutuhan**—membandingkan penawaran kreator secara objektif, berkoordinasi langsung via WhatsApp, dan memberi ulasan setelah karya selesai.
2. **Kreator Lokal (100% Penjual Jasa):** Menayangkan portofolio karya nyata dan **Paket Jasa (*Gigs*)** berharga transparan, melamar **Bursa Brief Terbuka UMKM**, memantau radar peluang kebutuhan per kecamatan, serta membangun reputasi lewat riwayat kerja terverifikasi.
3. **Admin (Kurator Platform):** Menjaga kredibilitas ekosistem dengan memverifikasi pendaftaran UMKM & Kreator (`MENUNGGU` / `TERVERIFIKASI` / `DITOLAK`), memoderasi kelayakan layanan publik, dan mengelola data master kategori serta wilayah kecamatan—**tanpa ikut campur menentukan pilihan bisnis UMKM**.

### 1.3 Prinsip Kerja & *Non-Goals* (Apa yang Sengaja Tidak Dilakukan)
- **0% Komisi & Non-Transaksional (`BR-06`):** Sistem tidak memproses keranjang belanja, *payment gateway*, atau *escrow*. Kesepakatan dan pembayaran terjadi langsung antara UMKM dan Kreator melalui WhatsApp + ringkasan kesepakatan kerja tertulis (MoU 1-halaman), sehingga 100% nilai ekonomi masuk ke kreator lokal.
- **Keputusan Transparan, Kendali Tetap di Manusia:** Algoritma *Simple Additive Weighting* (SAW) menyaring dan mengurutkan kandidat berdasarkan harga (*Cost*), estimasi waktu (*Cost*), rating riwayat (*Benefit*), serta kecocokan gaya (*Benefit*). Namun pemilik usaha tetap memegang kendali penuh dalam memilih.
- **Bukan E-Commerce Barang & Manajemen Stok:** Modul etalase produk e-commerce, pemasok bahan baku, dan stok harian telah dikeluarkan pada rombakan 7 Desember 2026 agar platform 100% fokus pada misi utama kolaborasi UMKM–Kreator.

---

## 2. Arsitektur & Teknologi Sistem

Platform dibangun sebagai **monorepo *strictly decoupled*** dengan tiga lapisan utama:

| Lapisan | Teknologi & Lokasi | Tanggung Jawab Utama |
| :--- | :--- | :--- |
| **Frontend Web App** | Next.js `16.4.6` (App Router, Turbopack), React `19.3`, TypeScript `5`, Tailwind CSS `v4`, Motion `14`, Phosphor Icons, `qrcode.react` (`frontend/`) | Antarmuka dua zona (*Zona A Publik* berpola Search-First & *Zona B Bento Workspace* Mode Malam/Terang), mesin SAW & analisis sensitivitas sisi klien, kompresor gambar Canvas, serta reverse proxy `/api/*` & `/uploads/*`. |
| **Backend REST API** | Go (Fiber v2), GORM, `golang-jwt/jwt/v5`, `bcrypt`, `google/uuid` (`backend/`) | Autentikasi JWT HMAC-SHA256 (*cookie HttpOnly* + *SameSite=Lax*, *fail-closed* di produksi), RBAC + middleware `RequireVerified`, *rate limiter* per IP, upload gambar tervalidasi *magic bytes* (JPEG/PNG/WebP maks 2 MB), serta endpoint `/api/v1/*`. |
| **Database & Seeder** | PostgreSQL + Prisma `7` (`prisma/schema.prisma`, `prisma/seed.ts`) | 11 tabel inti: `Pengguna`, `Admin`, `Kategori`, `Lokasi`, `Umkm`, `Kreator`, `Portofolio`, `LayananKreator`, `PermintaanJasa`, `PenawaranJasa`, dan `HistoriKerja`. |
| **Keamanan & Kualitas** | Vitest (`frontend`), Go `testing` (`backend`), ESLint `9`, GitHub Actions (`.github/workflows/ci.yml`) | Proteksi XSS pada tautan kontak (`sanitizeContactHref`), anti-*CSV formula injection* (`escapeCsvCell`), pembatasan ukuran body proxy 4 MB, CSP & header keamanan di `frontend/next.config.ts`. |

---

## 3. Penjelasan Lengkap Seluruh Fitur

Bagian ini memetakan **status jujur seluruh fitur saat ini**—mana yang sudah berjalan pasca-rombakan 7 Desember, mana celah rombakan yang harus dirapikan terlebih dahulu, dan komponen **nilai wah** yang ditambahkan untuk memaksimalkan penilaian juri Techcomfest 2027.

### 3.1 Fitur yang Sudah Aktif Berjalan (Pasca-Rombakan Tahap Awal)

#### A. Halaman Publik & Eksplorasi Jasa
1. **Beranda Fokus Kolaborasi (`/` — `frontend/src/app/page.tsx`)**
   - Hero *"Bantu UMKM naik level bersama kreator lokal"* dengan statistik langsung dari database (jumlah UMKM bergabung, kreator terverifikasi, kolaborasi selesai).
   - 4 kartu kategori jasa kreatif utama (*Foto Produk*, *Logo & Kemasan*, *Konten Promosi*, *Katalog Digital*) yang langsung menautkan ke filter katalog.
   - Cuplikan 6 paket jasa aktif siap pesan dan penjelasan 3 langkah cara kerja (`#cara-kerja`).
2. **Katalog Paket Jasa & *Smart Sort* SAW (`/jasa` — `frontend/src/app/jasa/page.tsx`, `JasaCatalogClient.tsx`)**
   - Pencarian kata kunci lintas judul paket, deskripsi, *deliverables*, dan nama studio.
   - Filter berdasarkan kategori jasa, wilayah kecamatan, dan batas harga maksimal (`<= Rp 200 rb`, `<= Rp 300 rb`, `<= Rp 500 rb`).
   - Tombol **"Urutkan Paling Cocok"** berbasis mesin SAW (`rankJasaSmart` di `frontend/src/lib/saw/smart-sort.ts`) dengan 4 preset prioritas: *Paling Cocok (Seimbang)*, *Paling Hemat*, *Paling Cepat Selesai*, dan *Rating Tertinggi*, menampilkan lencana peringkat `#N Cocok (XX%)` di kartu paket.
3. **Profil Kreator & Pesan Paket Langsung (`/jasa/[id]` — `frontend/src/app/jasa/[id]/page.tsx`, `KreatorDetailClient.tsx`)**
   - Profil studio terverifikasi, lokasi kecamatan, rating histori rata-rata, total proyek selesai, serta tombol **Tanya via WhatsApp**.
   - Daftar paket jasa lengkap dengan rincian *deliverables*, estimasi hari, jumlah revisi, galeri portofolio, dan ulasan UMKM sebelumnya.
   - Kotak aksi kanan (*sticky*): UMKM terverifikasi dapat memilih paket + mengisi catatan kebutuhan lalu mengirim pesanan langsung (`POST /api/v1/umkm/permintaan-jasa` dengan `layananId` → status `PAKET_LANGSUNG` / `DIPILIH`). Pengunjung tamu diarahkan ke `/masuk`/`/daftar`.
4. **Halaman Laporan Dampak SDG 8 (`/dampak` — `frontend/src/app/dampak/page.tsx`)**
   - Menampilkan 5 angka agregat langsung dari database (`GET /api/v1/dampak`): UMKM Terverifikasi, Kreator Lokal, Paket Jasa Aktif, Kolaborasi Selesai, dan Rata-rata Rating.
5. **Navigasi Publik, Pintasan Cepat, & Aksesibilitas**
   - `PublicNavbar.tsx` (bilah pencarian jasa global, 2 tautan bersih, tombol workspace adaptif peran).
   - `CommandPalette.tsx` (`Ctrl + K`) dengan isolasi menu berbasis rute peran (`PUBLIC`, `UMKM`, `KREATOR`, `ADMIN`).
   - `MobileBottomNav.tsx` (*floating dock* responsif untuk pengguna ponsel di halaman publik).

#### B. Autentikasi, Verifikasi, & Keamanan API
1. **Gerbang Masuk & Pendaftaran (`/masuk`, `/daftar` — `AuthClient.tsx`)**
   - Mode masuk dengan validasi format email & indikator kekuatan kata sandi.
   - **Tombol Login Demo 1-Klik** untuk 3 peran (*UMKM Pak Andi*, *Kreator Mbak Rina*, *Admin Ibu Ratna*) guna memudahkan pengujian dan demo juri.
   - Pendaftaran memilih peran secara tegas (`UMKM` vs `KREATOR`), kategori sesuai peran, kecamatan, dan nomor WhatsApp; akun baru otomatis berstatus `MENUNGGU`.
2. **Alur Status Kurasi (`/menunggu-verifikasi`, `/akses-ditolak`)**
   - Akun `MENUNGGU` mendapat daftar periksa persiapan; akun `DITOLAK` melihat catatan kurator dan dapat mengajukan ulang perbaikan profil (`POST /api/v1/auth/ajukan-ulang` via `ResubmitVerificationForm.tsx`).
   - Middleware backend Go (`AuthRequired`, `RequireRoles`, `RequireVerified`) memblokir akses lintas peran (`403`) dan rute kerja sebelum terverifikasi (`403`).
3. **Backend API Lengkap 11 Tabel (`backend/routes/routes.go`)**
   - Seluruh endpoint pembeli UMKM (`/api/v1/umkm/*`: dashboard, profil, permintaan-jasa, penawaran brief, terima-penawaran, catat selesai + hitung ulang `ratingHistori` otomatis), endpoint penjual Kreator (`/api/v1/kreator/*`: dashboard + radar peluang kecamatan, CRUD profil/portofolio/paket layanan, brief terbuka, kirim penawaran, tanggapan terima/tolak), dan endpoint kurator (`/api/v1/admin/*`) sudah aktif di Go Fiber.

---

### 3.2 Celah Rombakan yang Harus Diselesaikan Segera (Fase 1)

Meskipun backend dan halaman publik sudah beralih ke skema 11 tabel, **pekerjaan frontend Tahap 2 (Task 3 & 4 di [2026-12-07-part2-frontend-overhaul.md](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/docs/superpowers/plans/2026-12-07-part2-frontend-overhaul.md)) belum selesai**, sehingga masih terdapat celah kritis:
1. **Halaman Workspace UMKM Belum Dipindah (404 & Error API):** `AppShell.tsx` mengarahkan UMKM ke `/umkm`, `/umkm/brief`, `/umkm/brief/baru`, `/umkm/profil`—tiga rute terakhir **belum ada (404)**, sementara `/umkm` masih memanggil endpoint yang sudah dihapus (`/umkm/produk`, `/umkm/supplier`, `/umkm/stok`, `/umkm/riwayat`). Halaman lama (`/umkm/etalase`, `/umkm/stok`, `/umkm/supplier`, `/umkm/riwayat`, `/umkm/kreator/*`) masih tertinggal.
2. **Workspace Kreator Masih Monolitik & Ada Link Mati:** `/kreator/layanan`, `/kreator/brief`, dan `/kreator/profil` **belum dibuat (404)**; `kreator/page.tsx` masih menautkan tombol ke `/kreator-lokal` yang sudah dihapus.
3. **Panel Admin Masih Menyimpan Konteks Lama:** `AdminPanelClient.tsx` & `admin/page.tsx` masih memiliki tab *"Moderasi Produk"* (berisi array kosong karena tabel `Produk` sudah dihapus) serta tautan `/etalase/[slug]` yang 404.
4. **Tautan Mati & Copywriting Lama:** `VerificationOnboardingClient.tsx` dan `not-found.tsx` masih menautkan ke `/etalase`; `AuthClient.tsx` masih menyebut *"10 paket tema toko"* & *"Pemasok Terpilih SAW"*; `api-client.ts` masih menyimpan tipe/fungsi legacy.
5. **Mode Offline/Fallback Belum Sinkron (`showcase-fallback.ts`):** Jika frontend di-host terpisah atau backend Go sementara tidak aktif, `showcase-fallback.ts` belum melayani `/jasa`, `/jasa/kreator`, `/jasa/kreator/:id`, `PAKET_LANGSUNG`, maupun ringkasan `/umkm/dashboard` versi baru.

---

### 3.3 Fitur & Komponen "Nilai Wah" untuk Juri (Fase 2)

Dipetakan langsung ke **4 indikator penilaian Techcomfest 2027** (Fungsionalitas & Kinerja 30%, Kesesuaian Tema & Solusi 25%, UI/UX & *Best Visual* 25%, Video Demo 20%):

| No | Fitur Nilai Wah | Cara Kerja & Manfaat Nyata | Aset Existing yang Dimanfaatkan / Dibuat | Dampak ke Nilai Juri |
| :--- | :--- | :--- | :--- | :--- |
| **W1** | **Diagnosa Cepat "Cek Kesiapan Naik Level" (30 Detik)** | Kuesioner interaktif 3 langkah di `/` atau `/jasa` untuk UMKM yang masih bingung butuh jasa apa (cek kualitas foto, logo/kemasan, konten promosi, budget, dan target hari). Menghasilkan **Skor Kesiapan Visual (0–100%)** dan rekomendasi langsung ke filter `/jasa` atau praisi `/umkm/brief/baru`. | Komponen baru murni frontend (`VisualReadinessQuiz.tsx`) tanpa perubahan skema DB. | **Kesesuaian Tema (25%):** Menjawab akar kebingungan UMKM pemula sebelum memilih jasa. |
| **W2** | **Explainable SAW 2-Mode (Ramah Awam + Analisis Transparan)** | Di `/umkm/brief/[id]` (perbandingan pelamar) dan laci perbandingan `/jasa`: default menampilkan **"Urutkan Paling Cocok"** + alasan singkat dalam bahasa awam (*"Unggul: harga paling hemat & estimasi 2 hari"*). Pengguna/juri dapat membuka tab **"Analisis Transparan SAW"** berisi **Radar Duel Head-to-Head**, **Matriks Normalisasi**, **Uji Sensitivitas Bobot** (*drag slider* → lihat peringkat #1 bergeser *real-time*), dan **Titik Balik (*Tipping Point*)**. | Menghidupkan kembali `SawRadarComparison.tsx`, `SawMatrixTable.tsx`, `ScoreRing.tsx`, dan `analyzeSawSensitivity` (`lib/saw/engine.ts`). | **Kesesuaian Tema (25%) + Fungsionalitas (30%):** Pembeda teknis paling kuat dibanding marketplace biasa. |
| **W3** | **Etalase Transformasi "Sebelum vs Sesudah"** | Slider interaktif *Before/After* yang menunjukkan hasil nyata UMKM setelah berkolaborasi dengan kreator lokal (misal foto produk rumah tangga sebelum styling vs sesudah pemotretan profesional & desain kemasan). Ditampilkan di `/` dan `/dampak`. | Menghidupkan kembali `BeforeAfterSlider.tsx` + aset lokal `umkm-sambal-sebelum.jpg` vs `umkm-kuliner-sambal.jpg` (serta pasangan lain di `frontend/public/images/`). | **UI/UX *Best Visual* (25%) + Video Demo (20%):** Memberi efek visual instan dalam 3 detik pertama demo. |
| **W4** | **Surat Kesepakatan Kerja 1-Halaman (MoU) + Draf WA Terstruktur** | Untuk setiap pesanan (`PAKET_LANGSUNG` maupun `BRIEF` yang sudah memilih kreator) di `/umkm` dan `/kreator`: tombol **"Kirim Draf WA"** (otomatis mengisi ruang lingkup, batas revisi, harga, tenggat, catatan 0% komisi) dan **"Cetak Kesepakatan Ringkas (MoU 1-Halaman)"** siap simpan PDF lewat `window.print()`. | Memperluas `lib/saw/agreement.ts` + komponen pratinjau cetak bersih (`AgreementPrintModal.tsx`). | **SDG 8 (*Decent Work*):** Melindungi hak dan kejelasan kerja baik bagi kreator lepas maupun UMKM. |
| **W5** | **Peta Klaster Ekosistem Kecamatan & Ekspor Laporan Dampak** | Mengembalikan ke `/dampak`: peta sebaran 5 kecamatan Semarang (Tembalang, Banyumanik, Semarang Tengah, Pedurungan, Gunungpati) yang menunjukkan rasio UMKM vs Kreator + grafik tren & tombol **Unduh Laporan CSV** / **Cetak Ringkasan PDF**. | Menghidupkan kembali `LocalClusterMap.tsx`, `SmoothSplineAreaChart`, dan `lib/csv.ts` (`downloadCsvFile`). | **Kesesuaian Tema (25%) + UI/UX (25%):** Membuktikan dampak makro daerah berbasis data nyata. |
| **W6** | **Lini Masa Progres Pesanan 3-Tahap & Lightbox Portofolio** | Di `/umkm` dan `/kreator`, setiap pesanan tampil dengan *stepper* visual (`Menunggu Konfirmasi` → `Dikerjakan Kreator` → `Selesai & Diulas`) yang tersimpan nyata di PostgreSQL (status `DIKERJAKAN` saat kreator konfirmasi `TERIMA`) serta aksi kontekstual (*Terima/Tolak*, *Batalkan Brief*, *Hubungi WA*, *Tandai Selesai & Beri Ulasan*). Di `/jasa/[id]`, klik portofolio membuka lightbox beresolusi penuh lengkap dengan kategori & tahun karya. | Perluasan status di `bursa_kreator.go`/`permintaan.go` (tanpa migrasi DB) + komponen baru ringan & `DialogModal.tsx`. | **Fungsionalitas (30%) + *Best Visual* (25%):** Pengalaman pengguna terasa matang layaknya produk komersial siap rilis. |
| **W7** | **Moderasi Paket Jasa di Panel Admin & Mode Peninjau Juri 3-Menit** | Di `/admin`, tab *"Moderasi Produk"* yang kosong diganti menjadi **Moderasi Paket Jasa Aktif** (Admin bisa meninjau & menonaktifkan paket jasa melanggar ketentuan tanpa menghapus data) + grafik kesenjangan kecamatan nyata. Di `/masuk`, banner ringkas **Panduan Demo 3 Menit** memandu juri menguji 3 peran tanpa tersesat. | Tambah case `"LAYANAN"` pada `VerifyEntity` (`backend/controllers/admin.go`) + perbarui `AdminPanelClient.tsx` & `AuthClient.tsx`. | **Fungsionalitas (30%) + Demo Video (20%):** Tidak ada tab kosong/palsu, seluruh peran 100% berfungsi end-to-end. |

---

## 4. Rencana Selanjutnya (*Roadmap* Eksekusi & Pasca-Penyisihan)

Mengingat hari ini **16 Desember 2026** dan batas pengumpulan babak penyisihan adalah **18 Desember 2026 pukul 23.59 WIB**, rencana dibagi menjadi 4 fase prioritas ketat:

### Fase 1 — Penyelesaian Rombakan & Nol Tautan Mati (Target: Hari Ini, 16 Des Malam)
1. **Workspace Pembeli UMKM (`/umkm/*`):** Bangun `/umkm` (Pesanan Saya + ringkasan 3 metrik), `/umkm/brief` (Daftar Brief), `/umkm/brief/baru` (Buat Brief), `/umkm/brief/[id]` (Detail + Pelamar), dan `/umkm/profil` (Form Profil Usaha).
2. **Workspace Penjual Kreator (`/kreator/*`):** Bangun `kreator/layout.tsx` dan pecah ke 4 halaman terfokus: `/kreator` (Pesanan Masuk), `/kreator/layanan` (CRUD Paket Jasa), `/kreator/brief` (Bursa Brief Terbuka + Kirim Proposal), `/kreator/profil` (Profil, Kapasitas, & Galeri Portofolio).
3. **Pembersihan Legacy Total:** Hapus seluruh rute & komponen lama (`/umkm/etalase`, `/umkm/stok`, `/umkm/supplier`, `/umkm/riwayat`, `/umkm/kreator/*`, `UmkmCockpitClient`, `StockEstimatorClient`, `SupplierManagerClient`, `HistoryLedgerClient`, `KreatorWorkspaceClient`, `KreatorDirectoryClient`, `components/themes/`). Perbaiki tautan mati serta teks legacy di `VerificationOnboardingClient.tsx`, `not-found.tsx`, `privasi/page.tsx`, `ketentuan/page.tsx`, `robots.ts`, `AuthClient.tsx`, dan bersihkan `api-client.ts`.
4. **Sinkronisasi Backend Go & `showcase-fallback.ts`:** Perbarui `bursa_kreator.go`, `permintaan.go`, `kreator.go`, `public.go`, dan `admin.go` (persistensi status `"DIKERJAKAN"`, isolasi `PAKET_LANGSUNG` dari bursa brief, pembatalan brief `MENINJAU`, preload `Layanan`/`Penawaran`) lalu selaraskan seluruh rute 11 tabel di `showcase-fallback.ts` lengkap dengan verifikasi status akun (`RequireVerified`).

### Fase 2 — Aktivasi & Pemasangan Komponen "Nilai Wah" (Target: 17 Des Siang)
1. Pasang **Diagnosa Kesiapan Naik Level (`W1`)** + **Slider Sebelum/Sesudah (`W3`)** di `/` dan `/dampak`.
2. Pasang **Explainable SAW 2-Mode (`W2`)** di `/umkm/brief/[id]` (Radar Duel + Matriks + Uji Sensitivitas pada pelamar/kandidat) dan ringkasan alasan skor di `/jasa`.
3. Pasang **Lini Masa 3-Tahap & MoU 1-Halaman (`W4`, `W6`)** di `/umkm` & `/kreator` serta **Lightbox Portofolio** di `/jasa/[id]`.
4. Pasang **Peta Klaster Kecamatan + Grafik + Ekspor CSV/PDF (`W5`)** di `/dampak` serta **Moderasi Paket Jasa (`W7`)** di `/admin` + `backend/controllers/admin.go`.

### Fase 3 — Optimasi Kinerja, Dokumentasi GitHub, Hosting, & Video Demo (Target: 17 Des Malam – 18 Des Siang)
1. **Audit Kinerja & Kualitas:** Ganti `<img>` kartu dengan `next/image` ber-`sizes` optimal (atau optimasi ukuran asset JPG ~800KB di `frontend/public/images/`), jalankan `npm test`, `npm run lint`, `npm run build` di frontend, `go test ./...` & `go build -o server main.go` di backend, serta uji E2E manual 3 peran (UMKM → Kreator → Admin) pada layar desktop dan ponsel.
2. **Pembaruan Dokumentasi Repo:** Perbarui [README.md](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/README.md) dan [DESIGN.md](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/DESIGN.md) agar 100% mencerminkan arsitektur 11 tabel, akun demo aktual, dan fitur nilai wah terbaru.
3. **Deployment Publik & Video Demo:**
   - Hosting fullstack (PostgreSQL + Go Fiber + Next.js, misalnya via Railway/Render/VPS untuk Go+Postgres dan Vercel/VPS untuk Next.js dengan `BACKEND_INTERNAL_URL` & `SESSION_SECRET` kuat, atau fallback sinkron teruji).
   - Rekam **Video Demo 3–4 Menit** mengikuti alur cerita: *Masalah UMKM → Diagnosa & Slider Before/After → Cari Jasa & Smart Sort SAW → Pesan Paket / Buat Brief & Analisis Radar SAW → Kreator Terima/Lamar → MoU 1-Halaman & Selesai + Rating → Peta Dampak SDG 8 & Kurasi Admin*.
   - Kumpulkan tautan web, GitHub monorepo, dan Google Drive video demo (akses *viewer*) sebelum **18 Desember 2026 pukul 23.59 WIB**.

### Fase 4 — Persiapan Babak Final (Jika Lolos 6 Jan 2027 → Final Luring 27 Jan 2027 di Polines)
1. Konfirmasi finalis (batas 2–9 Januari 2027) dan siapkan *slide deck* untuk nominasi *Best Presentation* & *Best Spirit*.
2. Siapkan *walkthrough* arsitektur kode (Go Fiber, Prisma 7, algoritma SAW + *sensitivity analysis*, keamanan JWT/RBAC/magic bytes) untuk sesi verifikasi kode sumber oleh dewan juri sesuai ketentuan Rulebook Babak Final.
