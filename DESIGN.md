# Design: Pasar Lokal Pintar — Attitude Cobalt Marketplace & Nexora Bento System

Dokumen sumber kebenaran sistem desain, tema, dan gerak **Pasar Lokal Pintar**.

## 1. Palet Resmi Attitude & Gradasi Atmosferik
- `--att-pearl`: `#F2E6EE` (Soft Blush Pearl)
- `--att-rose`: `#FFCCF2` (Pastel Rose Glow)
- `--att-iris`: `#977DFF` (Periwinkle Iris)
- `--att-cobalt`: `#0033FF` (Electric Cobalt — Aksi Utama)
- `--att-ultra`: `#0600AB` (Deep Ultramarine — Hover & Kedalaman)
- `--att-midnight`: `#00033D` (Midnight Abyss — Panggung Gelap & Bento Workspace)

## 2. Arsitektur Dua Jalur Publik, Workspace Bento, & Tema Toko Tanpa Coding
- **Jalur Pelanggan (`/`, `/etalase`, `/etalase/[slug]`):** Header *Search-First* dengan pemilih kecamatan, tipografi `Plus Jakarta Sans` + `Geist` + `Geist Mono`, hero brutalist cobalt kompak (`0% Komisi · Langsung WA`) + **Pita 6 Kategori Cepat**, **Katalog Belanja Langsung** (`#katalog-belanja`) berfilter search/kategori/kecamatan dengan tombol `+ Catat WA` & Laci WA multi-item, **4 Koleksi Tematik + Chip Kebutuhan** (`#katalog-beranda`), jembatan ke `/untuk-umkm`, serta *Floating Bottom Dock* di ponsel.
- **Jalur Ekosistem UMKM & Kreator (`/untuk-umkm`, `/kreator-lokal`, `/kreator-lokal/[id]`, `/dampak`):** Hero khusus UMKM dengan **Navigasi Cepat Fasilitas** (`UmkmLandingHero`), **4 Fasilitas Gratis UMKM** (`UmkmOfferingsSection`), bukti *Before/After* kolaborasi kreator (`#bukti-kolaborasi`), studio interaktif **10 Paket Tema** (`#paket-tema-toko`), *Playground* SAW (`#simulasi-saw`), **Diagnosa Kesiapan 30 Detik** (`#diagnosa-kesiapan`), serta alur kerja 4 peran + FAQ (`#cara-kerja`).
- **Workspace Bento 3 Peran (`/umkm/*`, `/kreator`, `/admin`):** *Dark Bento Workspace* bawaan bergaya *Nexora × Helios × Alex OS* (`[data-workspace-theme="dark" | "light"]`) dengan *Greeting Banner* geometris, Jam WIB *Live*, kartu KPI *Sparkline*, *Smooth Dual-Spline Area Chart* ber-tooltip, cincin progres melingkar, dan *Bento Spotlight Rim*.
- **Studio Tema Toko UMKM (`/umkm/etalase` → `/etalase/[slug]`):** **10 paket tampilan siap pakai** tanpa *coding* (`cobalt`, `midnight`, `kuliner`, `minimalis`, `brutalist`, `brutalist-noir`, `brutalist-lime`, `sky`, `nusantara`, `matcha-atelier`) dengan *Live Theme Morphing* dan Studio Poster QR Meja Kasir A5.

## 3. Koreografi Motion 120fps
Seluruh gerak berbasis `motion/react` & GPU (`transform`, `opacity`, `clip-path`, SVG `pathLength` / `strokeDashoffset`), bebas `transition: all`, dan menghormati `prefers-reduced-motion`.
