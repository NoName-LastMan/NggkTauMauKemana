# Desain Penataan Alur Website — Pelanggan-First & Jalur Khusus UMKM

**Tanggal:** 16 Desember 2026  
**Skala Perubahan:** Perubahan kecil–menengah (murni frontend, tanpa ubah backend/database)

## 1. Tujuan & Alasan
Saat ini halaman beranda (`/`) menumpuk 8 bagian lintas audiens (pembeli, UMKM, kreator, dan simulasi SAW), sehingga pengunjung baru bingung menangkap tujuan utama website.

Penataan ulang ini memperjelas satu identitas utama: **Pasar Lokal Pintar adalah marketplace lokal pelanggan-first ("seperti Shopee, tapi bukan Shopee")** — pembeli langsung disambut produk UMKM di sekitar mereka dengan **0% komisi dan pemesanan langsung ke WhatsApp pemilik usaha**, sementara seluruh fitur penguatan bisnis UMKM, Kreator Lokal, dan metode SAW dipisahkan rapi ke halaman khusus **`/untuk-umkm`**.

## 2. Goals, Non-Goals, & Anti-Goals
- **Goals:**
  - Pelanggan yang mendarat di `/` langsung melihat produk dan toko UMKM di sekitar mereka, bisa menyaring berdasarkan kecamatan dan kategori, lalu mencatat pesanan ke WhatsApp.
  - Bagian bawah beranda (`/`) memiliki jembatan yang rapi dan tidak mengganggu menuju halaman khusus pelaku usaha (`/untuk-umkm`).
  - Seluruh cerita ekosistem UMKM, Kreator Lokal, Studio Tema Toko, dan Playground SAW tersusun utuh di `/untuk-umkm` (sekaligus mudah diakses juri lomba).
  - Navigasi publik (desktop navbar, mobile dock, footer, command palette) selaras dengan 2 jalur ini.
- **Non-Goals:**
  - Tidak mengubah backend Go Fiber (`backend/`), kontrak API `/api/v1/*`, maupun skema/seeder PostgreSQL (`prisma/`).
  - Tidak menghapus fitur Kreator, Bursa Brief, Proposal, SAW, atau halaman `/kreator-lokal`, `/etalase`, `/dampak`, `/umkm/*`, `/kreator`, `/admin`.
  - Tidak menambahkan keranjang checkout berbayar atau payment gateway (prinsip 0% komisi & langsung WhatsApp tetap dipertahankan).
- **Anti-Goals:**
  - Beranda kembali memanjang dan mencampur fitur B2B (jasa kreator / playground SAW) di tengah etalase belanja pembeli.
  - Link lama atau anchor `#simulasi-saw` / `#cara-kerja` putus tanpa tujuan yang jelas.

## 3. Batasan Teknis (Constraints)
- **Backend & Database:** 0 perubahan. Data produk, kecamatan, toko, dan statistik dampak sudah tersedia dari `GET /api/v1/etalase` dan `GET /api/v1/dampak`.
- **Desain & Motion:** Tetap mengikuti sistem desain di `DESIGN.md` (palet Attitude Cobalt, tipografi `Plus Jakarta Sans` + `Geist`, `motion/react` GPU-friendly, `prefers-reduced-motion`).
- **Verifikasi:** Harus lulus `npm --prefix frontend test`, `npm --prefix frontend run lint`, dan `npm --prefix frontend run build`.

## 4. Pendekatan yang Dipertimbangkan
1. **Pendekatan A — Beranda Pelanggan Kompak + Halaman Khusus `/untuk-umkm` *(Dipilih)***
   - Beranda `/` berisi 4 blok fokus pelanggan: (1) Banner kompak pelanggan + 6 kategori produk, (2) Produk UMKM sekitar dengan filter kategori & kecamatan, (3) Toko UMKM pilihan sekitar, (4) Strip penutup 3 langkah belanja + kartu ajakan rapi ke `/untuk-umkm`.
   - Halaman `/untuk-umkm` menampung Hero UMKM + komponen ekosistem yang sudah ada (`HomepageTransformationProof`, `StorefrontThemeShowcase`, `StickyPillarDiptych`, `LandingSawPlayground`, `HowItWorksAndFaq`) beserta tautan ke `/kreator-lokal`, `/daftar`, dan `/masuk`.
   - *Alasan dipilih:* Memberi keseimbangan terbaik antara akses produk cepat ala Shopee, pembeda jelas "0% komisi & langsung WA", dan keutuhan fitur lomba tanpa merombak ulang `/etalase`.
2. **Pendekatan B — Beranda Langsung Grid Katalog Penuh (Menyatukan `/etalase` ke `/`)**
   - *Trade-off:* Ruang menjelaskan pembeda "bukan Shopee" di layar pertama sangat sempit dan menuntut penggabungan ulang logika filter/peta `/etalase` ke `/`.

## 5. Rancangan Perubahan Frontend
- **Beranda Pelanggan (`frontend/src/app/page.tsx`):**
  - Hanya merender 4 blok pelanggan: `LandingHeroMotion` (versi kompak khusus pelanggan), `WeeklyFeaturedProducts` (dengan tambahan filter kecamatan), `FeaturedStorefronts`, dan komponen baru `CustomerHowAndUmkmBridge` (3 langkah belanja 0% komisi + banner rapi menuju `/untuk-umkm`).
- **Hero Pelanggan (`frontend/src/components/landing/LandingHeroMotion.tsx`):**
  - Fokus 100% pembeli: hapus kategori jasa kreator (`Foto Produk`, `Desain Kemasan`) dari pita kategori cepat (sisakan 6 kategori produk UMKM), hapus tombol sekunder SAW dari hero, ganti dengan CTA *"Lihat Semua Katalog"* / *"Jelajahi Sekitar"* + indikator singkat *"0% Komisi · Langsung WA · UMKM Terkurasi"*.
- **Produk Sekitar (`frontend/src/components/landing/WeeklyFeaturedProducts.tsx`):**
  - Tambahkan filter **Kecamatan** (otomatis diambil dari data `lokasiNama` produk yang ada + opsi `Semua Area`) berdampingan dengan filter kategori agar pembeli langsung merasakan konteks UMKM sekitar.
- **Landing Page Khusus UMKM (`frontend/src/app/untuk-umkm/page.tsx` — baru):**
  - Navbar publik + Hero khusus UMKM & Kreator (CTA: *Buka Toko Gratis* `/daftar`, *Coba Akun Demo* `/masuk`, *Lihat Galeri Kreator* `/kreator-lokal`) + `HomepageTransformationProof` + `StorefrontThemeShowcase` + `StickyPillarDiptych` + `LandingSawPlayground` (`#simulasi-saw`) + `HowItWorksAndFaq` (`#cara-kerja`) + `FooterMast`.
- **Navigasi & Pintu Masuk:**
  - `PublicNavbar.tsx`: Menu utama diringkas menjadi `Katalog` (`/etalase`), `Untuk UMKM` (`/untuk-umkm`), `Dampak` (`/dampak`), + `Masuk` & `Buka Toko`.
  - `MobileBottomNav.tsx`: 5 tab menjadi `Beranda` (`/`), `Katalog` (`/etalase`), `Disimpan` (`/etalase?tersimpan=1`), `Untuk UMKM` (`/untuk-umkm`), `Akun` (`/masuk`).
  - `FooterMast.tsx`: Perbarui link `/#simulasi-saw` → `/untuk-umkm#simulasi-saw`, tambahkan link `/untuk-umkm`, dan jaga agar link `/kreator-lokal` tetap tersedia di grup mitra/UMKM.
  - `CommandPalette.tsx`: Tambahkan rute `/untuk-umkm` dan perbarui label/deskripsi Beranda (`/`) agar mencerminkan fokus pelanggan.

## 6. Yang Diserahkan ke Implementasi
- Detail spacing visual, tata letak responsif kartu `CustomerHowAndUmkmBridge`, dan teks mikro (*microcopy*) pendukung selama tetap selaras dengan `DESIGN.md` dan 2 jalur di atas.
- Penambahan/pembaruan metadata SEO (`title`, `description`) untuk `/untuk-umkm` serta `sitemap.ts` jika relevan.
