# Design Spec: Pematangan Rombakan & Fitur Nilai Wah Techcomfest 2027

**Tanggal:** 16 Desember 2026  
**Target Acara:** Babak Penyisihan Web Application Techcomfest 2027 (Sub-Tema 2: *Economy & Digital Empowerment*, deadline 18 Desember 2026 pukul 23.59 WIB).  
**Dokumen Pendukung:** [DOKUMEN_PRODUK_DAN_FITUR.md](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana/docs/DOKUMEN_PRODUK_DAN_FITUR.md)

---

## 1. Intent & Why

Overhaul 7 Desember 2026 memfokuskan **Pasar Lokal Pintar** dari platform e-commerce barang menjadi platform dua sisi **"Bantu UMKM Naik Level Bersama Kreator Lokal"**. Bagian database (`prisma/schema.prisma`, 11 tabel) dan backend REST API (`backend/routes/routes.go`) sudah selesai, begitu juga halaman publik (`/`, `/jasa`, `/jasa/[id]`, `/dampak`) dan shell navigasi. Namun workspace `UMKM`, workspace `KREATOR`, panel `ADMIN`, serta `showcase-fallback.ts` masih setengah rampung sehingga menghasilkan rute 404 dan pemanggilan endpoint backend yang sudah dihapus.

Tujuan perubahan ini adalah:
1. **Menuntaskan seluruh sisa rombakan frontend** agar 100% rute di navigasi, tombol aksi, panel admin, dan fallback offline berjalan mulus tanpa error fatal atau 404.
2. **Menghidupkan dan menambah komponen "nilai wah"** yang selaras dengan misi SDG 8 (*Decent Work and Economic Growth*) serta 4 rubrik juri Techcomfest 2027 (Fungsionalitas & Kinerja 30%, Kesesuaian Tema & Solusi 25%, UI/UX *Best Visual* 25%, Video Demo 20%).

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
- Menuntaskan seluruh rute workspace terisolasi peran:
  - `UMKM` (Pembeli): `/umkm`, `/umkm/brief`, `/umkm/brief/baru`, `/umkm/brief/[id]`, `/umkm/profil`.
  - `KREATOR` (Penjual): `/kreator`, `/kreator/layanan`, `/kreator/brief`, `/kreator/profil`.
  - `ADMIN` (Kurator): `/admin` dengan tab Verifikasi, Moderasi Paket Jasa, dan Master Data.
- Menghapus seluruh halaman/komponen/utilitas legacy (`/etalase`, `/umkm/stok`, `/umkm/supplier`, `/umkm/riwayat`, `/umkm/kreator/*`, `/kreator-lokal`) sehingga nol tautan mati di `frontend/src`.
- Menyelaraskan `frontend/src/lib/showcase-fallback.ts` dengan seluruh kontrak API 11 tabel agar mode demo tanpa backend tetap berjalan penuh.
- Menghadirkan 7 fitur nilai wah: (W1) Diagnosa Kesiapan Naik Level, (W2) Explainable SAW 2-Mode (Ramah Awam + Studio Transparan di `/umkm/brief/[id]`), (W3) Slider Transformasi Sebelum/Sesudah di `/` & `/dampak`, (W4) MoU 1-Halaman Siap Cetak + Draf WA, (W5) Peta Klaster Kecamatan + Grafik + Ekspor CSV/PDF di `/dampak`, (W6) Lini Masa 3-Tahap Pesanan + Lightbox Portofolio, dan (W7) Moderasi Paket Jasa Admin + Panduan Demo Juri di `/masuk`.
- Memperbarui `README.md` & `DESIGN.md` agar akurat terhadap arsitektur 11 tabel.

### Non-Goals
- **Tidak menambah tabel database baru** di `prisma/schema.prisma` (11 tabel inti dipertahankan).
- **Tidak membangun payment gateway, escrow, atau keranjang belanja barang** (`BR-06` tetap 0% komisi & koordinasi WA).
- **Tidak mengintegrasikan LLM eksternal / API berbayar** yang menambah kerentanan latensi, biaya kunci API, atau kegagalan saat demo juri berlangsung.

### Anti-Goals (Kondisi Gagal Meski Kode Jalan)
- Halaman atau tombol di `AppShell`, `CommandPalette`, `AdminPanelClient`, atau `VerificationOnboardingClient` masih mengarah ke rute 404.
- Pengunjung belum login atau peran salah melihat aksi yang seharusnya terlarang (misal Kreator bisa memesan paket atau melihat menu `/umkm/*`).
- Fitur "nilai wah" memakai angka fiktif yang tidak tersambung ke filter/alur nyata atau merusak performa muat halaman.
- `README.md` di repo GitHub masih mempromosikan fitur yang sudah dihapus.

---

## 3. Constraints

- **Next.js 16 (`AGENTS.md`):** Menggunakan `cacheComponents: true` (`connection()` sebelum membaca cookies/data dinamis di Server Component), font lokal (`frontend/src/app/fonts/`), dan CSP ketat di `frontend/next.config.ts` (`img-src 'self' data: blob: https:`, `frame-src 'self' https://maps.google.com https://www.google.com`).
- **Isolasi Peran Ketat:** `UMKM` hanya mengakses `/umkm/*` & `/api/v1/umkm/*`; `KREATOR` hanya mengakses `/kreator/*` & `/api/v1/kreator/*`; `ADMIN` hanya `/admin` & `/api/v1/admin/*`.
- **Kompatibilitas Offline Showcase:** `frontend/src/lib/showcase-fallback.ts` tidak boleh mengembalikan data yang melanggar batas peran dan harus mengikuti format JSend + HS256 JWT (`SESSION_SECRET`).
- **Kualitas & CI Gate:** Wajib lolos `npm --prefix frontend test`, `npm --prefix frontend run lint`, `npm --prefix frontend run build`, `cd backend && go test ./...`, dan `cd backend && go build -o server main.go`.
- **Keterbatasan Waktu Lomba:** Seluruh implementasi harus rampung dan stabil sebelum penutupan pengumpulan karya **18 Desember 2026 pukul 23.59 WIB**.

---

## 4. Approaches Considered & Selected Approach

### Pendekatan yang Dipertimbangkan
1. **Pendekatan A — Minimal Bugfix Saja (Tutup Rombakan Tanpa Fitur Nilai Wah)**
   - *Lingkup:* Hanya menyelesaikan Task 3 & 4 dari rencana 7 Desember agar tidak ada 404.
   - *Trade-off:* Cepat dan aman, tetapi halaman publik & dashboard terasa terlalu datar (sebagian besar aset unggulan seperti `BeforeAfterSlider`, `SawRadarComparison`, `LocalClusterMap`, dan `agreement.ts` malah mati/terbuang). Kurang maksimal untuk mengejar bobot 25% Desain/*Best Visual* dan 20% Video Demo.
2. **Pendekatan B — Rombakan + Ekspansi Backend Berat (Chat WebSocket, AI Vision API, Revisi File Storage)**
   - *Lingkup:* Tambah tabel database baru, WebSocket server di Go, dan integrasi API AI eksternal.
   - *Trade-off:* Risiko regresi sangat tinggi dalam sisa waktu ~48 jam menuju 18 Desember; ketergantungan API eksternal rawan gagal saat penjurian atau tanpa kuota; tidak diperlukan oleh Rulebook maupun PRD.
3. **Pendekatan C (Direkomendasikan & Dipilih) — Penyelesaian Rombakan Tuntas + Aktivasi & Komposisi Nilai Wah Berbasis Aset Teruji**
   - Lingkup: Menyelesaikan seluruh Task 3 & 4, membersihkan legacy + menyinkronkan `showcase-fallback.ts`, memperluas beberapa handler backend Go secara terarah (`admin.go`, `bursa_kreator.go`, `permintaan.go`, `kreator.go`, `public.go`, `routes.go`) tanpa migrasi skema DB (kolom `status` bertipe `String` di `PermintaanJasa`), serta menghidupkan dan menggabungkan aset kuat yang sudah teruji di repo (`BeforeAfterSlider`, `SawRadarComparison`, `SawMatrixTable`, `ScoreRing`, `evaluateSaw`/`analyzeSawSensitivity`, `LocalClusterMap`, `agreement.ts`, `csv.ts`, `BentoDashboardWidgets`) ditambah komponen UI baru yang deterministik (`VisualReadinessQuiz`, `OrderTimeline`, `PortfolioLightbox`, `AgreementPrintModal`).
   - Alasan Memilih: Nol perubahan skema PostgreSQL (zero migration risk), status progres pesanan 3-tahap & pembatalan brief tersimpan nyata di PostgreSQL, memaksimalkan skor pada seluruh 4 kriteria juri Techcomfest 2027, dan realistis selesai + teruji + ter-hosting sebelum 18 Desember 2026.

---

## 5. Architecture & Detailed Component Design

### 5.1 Penyelesaian Workspace `UMKM` (Pembeli Jasa)
1. **`/umkm` (`Pesanan Saya` — `frontend/src/app/umkm/page.tsx` + `UmkmOrdersClient.tsx`):**
   - Konsumsi `getUmkmDashboard(token)` → `{ umkm, ringkasan: { briefTerbuka, pesananBerjalan, pesananSelesai }, pesananTerbaru }`. Status `"DIPILIH"` dan `"DIKERJAKAN"` dihitung bersama sebagai `pesananBerjalan`.
   - Tampilkan `WorkspaceGreetingBanner` (`actionHref="/jasa"`, `actionLabel="Cari Paket Jasa"`), 3 `SparklineKpiCard` (*Brief Terbuka*, *Pesanan Berjalan*, *Kolaborasi Selesai*), dan daftar pesanan terbaru (`PAKET_LANGSUNG` & `BRIEF`).
   - Setiap kartu pesanan menampilkan **Lini Masa 3-Tahap (`OrderTimeline`)**:
     - Tahap 1 (*Menunggu Konfirmasi / Penawaran*): status `MENINJAU` atau `DIPILIH`
     - Tahap 2 (*Dikerjakan Kreator*): status `DIKERJAKAN`
     - Tahap 3 (*Selesai & Diulas* / *Dibatalkan*): status `SELESAI` atau `BATAL`
   - Aksi pada pesanan: tombol **WhatsApp Kreator** (memakai `buildCreatorAgreementWhatsApp` dari `lib/saw/agreement.ts`), tombol **Cetak MoU 1-Halaman** (`AgreementPrintModal` — untuk `BRIEF`, harga & estimasi hari diambil dari `Penawaran` berstatus `DITERIMA` dengan fallback ke `anggaranMaks`/`tenggatHari`), tombol **Batalkan Brief** pada brief `MENINJAU` (`PATCH /api/v1/umkm/permintaan-jasa/:id/batal`), serta modal **"Tandai Selesai & Beri Ulasan"** pada pesanan `DIPILIH`/`DIKERJAKAN` (`PATCH /api/v1/umkm/permintaan-jasa` dengan `{ permintaanId, selesai, rating, catatan }`).
2. **`/umkm/brief` (`Brief Saya` — `frontend/src/app/umkm/brief/page.tsx` + `UmkmBriefListClient.tsx`):**
   - Konsumsi `getUmkmPermintaanList(token)` (backend mem-preload `Layanan`, `KreatorTerpilih.Lokasi`, `HistoriKerja`, dan `Penawaran`). Filter berdasarkan tipe (`SEMUA` / `BRIEF` / `PAKET_LANGSUNG`) dan status (`MENINJAU` / `DIPILIH` / `DIKERJAKAN` / `SELESAI` / `BATAL`), menampilkan jumlah penawaran masuk (`jumlahPenawaran`), tombol batal untuk brief `MENINJAU`, dan tautan ke `/umkm/brief/[id]` atau `/umkm/brief/baru`.
3. **`/umkm/brief/baru` (`Buat Brief` — `frontend/src/app/umkm/brief/baru/page.tsx` + `UmkmBriefCreateClient.tsx`):**
   - Mendukung query `?kategori=`, `?anggaran=`, `?tenggat=` (dipraisi otomatis dari `VisualReadinessQuiz`).
   - Menyediakan 4 template brief siap pakai (Foto Menu, Logo & Kemasan, Konten Reels, Katalog Digital) dan mengirim `POST /api/v1/umkm/permintaan-jasa` (mode `BRIEF`, tanpa `layananId`) lalu redirect ke `/umkm/brief/[id]`.
4. **`/umkm/brief/[id]` (`Detail Brief & Analisis Pelamar SAW` — `frontend/src/app/umkm/brief/[id]/page.tsx` + `UmkmBriefDetailClient.tsx`):**
   - Konsumsi `getPermintaanDetail(id, token)` + `getBriefPenawaran(id, token)`.
   - Jika terdapat `>= 1` penawaran masuk (`PenawaranJasa`), menampilkan dua mode tampilan untuk memilih kreator, keduanya menandai seluruh penawaran masuk sebagai `eligible: true` agar konsisten dan tidak pernah mengosongkan grafik radar, sambil memberi lencana informasi *"Di atas anggaran"* / *"Melebihi tenggat"* bila melampaui target brief:
     - **Mode Ringkas (Default):** Tombol **"Urutkan Pelamar Terbaik"** (`rankJasaSmart` dengan pilihan `seimbang`, `hemat`, `cepat`, `kualitas`) + badge skor kecocokan (`ScoreRing`) dan ringkasan keunggulan dalam bahasa awam + tombol **"Pilih & Terima Penawaran"** (`POST /api/v1/umkm/permintaan-jasa/:id/terima-penawaran`).
     - **Mode Analisis Transparan SAW (Expandable):** Menjalankan `evaluateSaw` & `analyzeSawSensitivity` pada penawaran masuk (kriteria: *Harga Tawaran* [Cost], *Estimasi Hari* [Cost], *Rating Kreator* [Benefit]), menampilkan `SawRadarComparison`, `SawMatrixTable`, dan slider bobot interaktif + indikator *Tipping Point*.
   - Jika `status` adalah `DIPILIH`, `DIKERJAKAN`, atau `SELESAI`, menampilkan kartu kreator terpilih (menggunakan harga/estimasi dari `Penawaran` yang `DITERIMA` bila bertipe `BRIEF`) + tombol WhatsApp + MoU 1-Halaman + Tandai Selesai.
5. **`/umkm/profil` (`Profil Usaha` — `frontend/src/app/umkm/profil/page.tsx` + `UmkmProfilFormClient.tsx`):**
   - Form edit `namaUsaha`, `deskripsi`, `kategoriId`, `lokasiId`, `alamatLengkap`, `kontak`, dan `fotoSampul` (memakai `ImageUploadInput` yang sudah ada) → `PATCH /api/v1/umkm/profil`.

### 5.2 Penyelesaian Workspace `KREATOR` (Penjual Jasa)
1. **`frontend/src/app/kreator/layout.tsx`:** Server layout yang menjalankan `requireKreatorWorkspace()` dan membungkus seluruh `/kreator/*` dalam `<AppShell user={session}>` (mengurangi duplikasi guard di 4 halaman).
2. **`/kreator` (`Pesanan Masuk` — `frontend/src/app/kreator/page.tsx` + `KreatorOrdersClient.tsx`):**
   - `WorkspaceGreetingBanner` dengan `actionHref="/jasa/${kreator.id}"` (*Lihat Profil Publik*), 3 `SparklineKpiCard` (*Pesanan Aktif*, *Proyek Selesai*, *Rating Histori*), dan daftar pesanan masuk (`PAKET_LANGSUNG` & `BRIEF` yang menunjuk kreator). Backend `GetKreatorDashboard` wajib mem-preload `Umkm.Lokasi`, `Layanan`, `Penawaran`, dan `HistoriKerja` agar `judul`/`deliverables`/`jumlahRevisi` dan harga proposal terpilih tampil utuh tanpa query ganda.
   - Aksi per pesanan: Lini Masa 3-Tahap (`DIPILIH` = Tahap 1 menunggu konfirmasi kreator, `DIKERJAKAN` = Tahap 2 sedang dikerjakan, `SELESAI`/`BATAL` = Tahap 3), tombol **Konfirmasi / Terima** (status `DIPILIH` → `DIKERJAKAN`) atau **Tolak Penunjukan** (`PATCH /api/v1/kreator/permintaan/:id/tanggapan`), tombol **WhatsApp UMKM**, dan **Cetak MoU 1-Halaman**.
   - Ringkasan **Radar Peluang Kecamatan** (`opportunityRadar` dari `GetKreatorDashboard`) agar kreator melihat kecamatan dengan permintaan jasa tertinggi namun masih minim kreator.
3. **`/kreator/layanan` (`Paket Jasa` — `frontend/src/app/kreator/layanan/page.tsx` + `KreatorGigsClient.tsx`):**
   - CRUD penuh paket jasa (`GET/POST /api/v1/kreator/layanan`, `PATCH/DELETE /api/v1/kreator/layanan/:id`): `judul`, `deskripsi`, `deliverables`, `harga`, `estimasiHari`, `jumlahRevisi`, dan toggle status `aktif`.
4. **`/kreator/brief` (`Cari Brief UMKM` — `frontend/src/app/kreator/brief/page.tsx` + `KreatorOpenBriefsClient.tsx`):**
   - Konsumsi `getOpenBriefsForKreator(token)` + `getKreatorPenawaran(token)` (`GET /api/v1/kreator/penawaran`).
   - Filter kategori, anggaran minimal, dan tenggat maksimal; modal kirim proposal (`POST /api/v1/kreator/penawaran`: `hargaTawaran`, `estimasiHari`, `pesanProposal`) serta tab **Riwayat Lamaran Saya** beserta statusnya (`MENUNGGU`, `DITERIMA`, `DITOLAK`).
5. **`/kreator/profil` (`Profil & Portofolio` — `frontend/src/app/kreator/profil/page.tsx` + `KreatorProfileClient.tsx`):**
   - Form profil studio (`namaStudio`, `bio`, `kategoriId`, `lokasiId`, `hargaMulai`, `estimasiHari`, `kapasitasTersedia`, `kontak` → `PATCH /api/v1/kreator/profil`) serta tambah/hapus item portofolio dengan `ImageUploadInput` (`POST /api/v1/kreator/portofolio`, `DELETE /api/v1/kreator/portofolio/:id`).

### 5.3 Pembaruan Backend Terarah & Panel Admin
- **Backend Go (`backend/controllers/` & `routes/routes.go` — tanpa migrasi DB):**
  - `bursa_kreator.go`:
    - `RespondToAssignedBrief`: `aksi == "TERIMA"` memperbarui `PermintaanJasa.Status` menjadi `"DIKERJAKAN"` (dan menolak jika status sudah `"DIKERJAKAN"`/`"SELESAI"`/`"BATAL"`); `aksi == "TOLAK"` memeriksa `brief.Tipe`: bila `"PAKET_LANGSUNG"`, ubah `status = "BATAL"` (tidak boleh kembali ke bursa brief terbuka); bila `"BRIEF"`, kembalikan `kreatorTerpilihId = nil` dan `status = "MENINJAU"`.
    - `GetOpenBriefsForKreator`: tambahkan syarat `"tipe" = 'BRIEF'` di query agar pesanan paket langsung tidak pernah muncul di bursa brief terbuka.
    - `GetUmkmPermintaanList`: preload juga `KreatorTerpilih.Lokasi` dan `Penawaran`.
  - `permintaan.go` & `routes.go`:
    - Tambah `CancelUmkmPermintaan` (`PATCH /api/v1/umkm/permintaan-jasa/:id/batal`) khusus untuk `PermintaanJasa` milik UMKM dengan `status == "MENINJAU"` dan `kreatorTerpilihId == nil`: set `status = "BATAL"` dan seluruh `PenawaranJasa` terkait menjadi `"DITOLAK"`.
    - `GetPermintaanJasaDetail`: preload `Umkm.Lokasi`, `KreatorTerpilih.Lokasi`, dan `Penawaran`.
  - `kreator.go`:
    - `GetKreatorDashboard`: tambahkan `.Preload("Layanan")`, `.Preload("Penawaran")`, `.Preload("HistoriKerja")` pada query `activeBriefs`.
  - `umkm.go` & `public.go`:
    - `GetUmkmDashboard` dan `GetDampakStats`: sertakan status `"DIKERJAKAN"` bersama `"DIPILIH"` saat menghitung `pesananBerjalan` dan `totalBriefTerpenuhi`.
  - `admin.go`:
    - Pada `VerifyEntity`: tambahkan `case "LAYANAN":` untuk mengaktifkan (`status == "AKTIF"`) atau menonaktifkan (`status == "NONAKTIF"`) `LayananKreator.Aktif` (menerima `catatanAdmin` opsional untuk ditampilkan di respon/log aktivitas sesi admin tanpa menambah kolom DB; re-aktivasi kreator di `/kreator/layanan` tetap terbuka pada ruang lingkup penyisihan dan penguncian admin dicatat sebagai peningkatan pasca-lomba).
    - Pada `GetAdminDashboard`: tambahkan ringkasan `permintaanStats` (`totalBrief`, `paketLangsung`, `selesai`) tanpa mengubah field `umkms`, `kreators`, `kategoris`, `lokasis`.
- **Frontend Admin (`frontend/src/app/admin/page.tsx` & `AdminPanelClient.tsx`):**
  - Hapus tipe/tab `produkList` dan tautan `/etalase/[slug]`.
  - Ganti tab kedua menjadi **Moderasi Paket Jasa** yang menampilkan seluruh `LayananKreator` milik kreator (dengan tombol *Aktifkan / Nonaktifkan Tayang* ke `PATCH /api/v1/admin/verifikasi` target `"LAYANAN"`).
  - Tautan kreator terverifikasi pada daftar kurasi mengarah ke `/jasa/${k.id}`.

### 5.4 Komponen "Nilai Wah" Publik, Gating Peran, & Bersama
1. **Diagnosa "Cek Kesiapan Naik Level" (`VisualReadinessQuiz.tsx`):**
   - Dipasang di `/` (bagian interaktif di bawah 4 kategori) dan dapat dibuka di `/jasa`.
   - Menerima `userRole: UserRole | null`.
   - Input: 3 kondisi usaha (*Foto Produk*, *Logo & Kemasan*, *Konten & Katalog Digital*) + perkiraan anggaran (`<= Rp 200 rb`, `<= Rp 300 rb`, `> Rp 300 rb`) + kebutuhan waktu.
   - Output: Skor Kesiapan Visual (`0–100%`), prioritas perbaikan #1, dan 2 CTA adaptif peran: **"Lihat Paket Jasa yang Cocok"** (`/jasa?kategori=...&maxHarga=...`) untuk semua pengunjung, sedangkan CTA kedua **"Buat Brief Otomatis"** (`/umkm/brief/baru?kategori=...&anggaran=...&tenggat=...`) hanya tampil untuk `UMKM` (pengunjung belum login diarahkan ke `/daftar?peran=UMKM`, sedangkan `KREATOR`/`ADMIN` tidak melihat tombol pesan brief UMKM).
2. **Etalase Transformasi Sebelum vs Sesudah (`BeforeAfterSlider.tsx`):**
   - Dipasang di `/` (seksi *"Bukti Nyata Naik Level"*) dan di `/dampak` (bersama contoh hasil foto/kemasan memakai `umkm-sambal-sebelum.jpg` → `umkm-kuliner-sambal.jpg` dan `creator-studio-session.jpg` → `creator-packaging-design.jpg`).
3. **Explainable SAW di Katalog Publik (`/jasa` — `JasaCatalogClient.tsx`):**
   - Menerima `userRole: UserRole | null`; tombol fallback *"Buat Brief Kebutuhan"* saat filter kosong hanya tampil untuk `UMKM` atau diarahkan ke `/daftar?peran=UMKM` bagi tamu.
   - Saat *"Urutkan Paling Cocok"* aktif, setiap kartu menampilkan `ScoreRing` mini + 1 baris penjelasan keunggulan otomatis (*"Unggul pada Tarif Hemat"* / *"Tercepat 2 hari"* / *"Rating 4.9"*) serta tombol opsional **"Bandingkan Top 3 (SAW)"** yang membuka modal `SawRadarComparison` + `SawMatrixTable` untuk 3 paket teratas.
4. **Gating Verifikasi di Detail Kreator (`/jasa/[id]` — `page.tsx` & `KreatorDetailClient.tsx`):**
   - Saat `session?.peran === "UMKM"`, Server Component memanggil `getMe(token)` untuk meneruskan `isVerified: boolean`. Jika `!isVerified` (`MENUNGGU` / `DITOLAK`), form pemesanan paket diganti dengan pemberitahuan status verifikasi dan tautan ke `/menunggu-verifikasi` agar tidak memicu error `403` saat submit.
5. **Peta Klaster & Laporan Dampak (`/dampak` — `ImpactDashboardClient.tsx`):**
   - Mengembalikan komponen `LocalClusterMap.tsx` (dihitung dari sebaran `umkms` dan `kreators` terverifikasi per `lokasiId`), `SmoothSplineAreaChart` (UMKM vs Kreator per kecamatan), serta tombol **Unduh Laporan CSV** (`downloadCsvFile`) dan **Cetak Ringkasan PDF** (`window.print()`).
6. **Lightbox Portofolio (`/jasa/[id]` — `KreatorDetailClient.tsx`):**
   - Klik kartu portofolio membuka `DialogModal` dengan foto penuh, judul, ringkasan, dan tahun karya.
7. **Panduan Uji Coba Cepat Juri (`/masuk` — `AuthClient.tsx`):**
   - Memperbarui teks kartu demo 3 peran agar 100% mencerminkan fitur baru (*Pesan Paket & Analisis SAW*, *Kelola Paket & Lamar Brief*, *Kurasi Mitra & Moderasi Jasa*) dan menghilangkan seluruh referensi etalase/supplier/stok.

### 5.5 Pembersihan Legacy, Kinerja, & Sinkronisasi Fallback
- **Hapus Rute & File Legacy:**
  - App routes: `frontend/src/app/umkm/etalase/`, `frontend/src/app/umkm/stok/`, `frontend/src/app/umkm/supplier/`, `frontend/src/app/umkm/riwayat/`, `frontend/src/app/umkm/kreator/`.
  - Components: `frontend/src/components/operations/`, `frontend/src/components/history/`, `frontend/src/components/themes/` (termasuk `StorefrontLivePreview.tsx` yang mengimpor `storefront-themes.ts`), `frontend/src/components/umkm/UmkmEtalaseManager.tsx`, `frontend/src/components/umkm/UmkmCockpitClient.tsx`, `frontend/src/components/kreator/KreatorWorkspaceClient.tsx`, `frontend/src/components/kreator/KreatorDirectoryClient.tsx`, `frontend/src/components/kreator/CreatorBriefWizard.tsx`, `frontend/src/components/kreator/BriefProposalsPanel.tsx`, `frontend/src/components/saw/SawDecisionStudio.tsx`.
  - Libs & stale tests: `frontend/src/lib/wa-bag-store.ts`, `frontend/src/lib/wa-bag-store.test.ts`, `frontend/src/lib/whatsapp-order.ts`, `frontend/src/lib/whatsapp-order.test.ts`, `frontend/src/lib/storefront-themes.ts`, `frontend/src/lib/storefront-themes.test.ts`, `frontend/src/lib/open-hours.ts`, `frontend/src/lib/open-hours.test.ts`, `frontend/src/lib/saw/health.ts`, `frontend/src/lib/saw/health.test.ts`. *Catatan:* `SawRadarComparison.tsx`, `SawMatrixTable.tsx`, `ScoreRing.tsx`, `lib/saw/engine.ts`, `lib/saw/radar.ts`, `lib/saw/smart-sort.ts`, `lib/saw/agreement.ts` **dipertahankan dan dipakai aktif**.
- **Perbaiki Tautan Mati, Copy Legacy, & `api-client.ts`:**
  - `VerificationOnboardingClient.tsx`: ganti `/etalase` → `/jasa`, perbarui `PREP_ITEMS.UMKM`, ringkasan pesan status (hapus referensi *"10 Paket Tema Toko"*, *"jam operasional toko"*, dan *"manajemen produk"*), serta `QUICK_DEMO_WORKSPACES`.
  - `privasi/page.tsx` & `ketentuan/page.tsx`: perbarui copywriting dari etalase produk/supplier menjadi kolaborasi jasa UMKM–Kreator.
  - `not-found.tsx`: `/etalase` → `/jasa` ("Lihat Katalog Jasa").
  - `robots.ts`: ganti `/etalase` dengan `/jasa`.
  - `api-client.ts` + `api-client.test.ts`: hapus `getEtalaseList`, `getEtalaseDetail`, `getUmkmProduk`, `getUmkmSuppliers`, `getUmkmStok`, `getUmkmRiwayat` serta interface legacy; tambah `getKreatorPenawaran(token)` & tipe `PermintaanStats`.
- **Sinkronisasi `showcase-fallback.ts` & `showcase-fallback.test.ts`:**
  - Bersihkan seluruh data produk/supplier/stok/etalase dari fallback; enforce `statusVerifikasi === "TERVERIFIKASI"` (`403 VERIFICATION_REQUIRED`) di `verifyShowcaseRole` agar identik dengan Go `RequireVerified()`; tambahkan endpoint `/jasa`, `/jasa/kreator`, `/jasa/kreator/:id`, `/jasa/kreator/:id/layanan`, `POST /umkm/permintaan-jasa` (mode `PAKET_LANGSUNG` & `BRIEF`), `PATCH /umkm/permintaan-jasa/:id/batal`, `GET /umkm/dashboard`, `PATCH /umkm/permintaan-jasa` (catat selesai + update `ratingHistori`), `GET /kreator/penawaran`, `PATCH /kreator/permintaan/:id/tanggapan` (`TERIMA` → `DIKERJAKAN`, `TOLAK` membedakan `PAKET_LANGSUNG` vs `BRIEF`), dan `PATCH /admin/verifikasi` target `LAYANAN`.
- **Optimasi Gambar (`next/image`):**
  - Ganti `<img>` di `page.tsx`, `JasaCatalogClient.tsx`, dan `KreatorDetailClient.tsx` menjadi `<Image>` Next.js dengan `sizes` akurat agar ukuran transfer otomatis menyusut ke AVIF/WebP saat production.

---

## 6. Apa yang Diserahkan ke Pelaksana (*Builder Latitude*)

- Penentuan rincian salinan mikro (*microcopy*), tata letak CSS spesifik dalam token `tokens.css`, urutan kolom tabel di Admin/Dampak, serta detail implementasi modal print MoU 1-halaman dan lightbox selama mematuhi kontrak interface, tipe TypeScript, dan skema 11 tabel di atas.
- Penyusunan skrip dan narasi video demo final berdasarkan alur yang sudah diverifikasi di dokumen ini.
