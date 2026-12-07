# Design: Pasar Lokal Pintar — Attitude Cobalt Marketplace & Nexora Bento System

Dokumen sumber kebenaran sistem desain, tema, dan gerak **Pasar Lokal Pintar**.

## 1. Palet Resmi Attitude & Gradasi Atmosferik
- `--att-pearl`: `#F2E6EE` (Soft Blush Pearl)
- `--att-rose`: `#FFCCF2` (Pastel Rose Glow)
- `--att-iris`: `#977DFF` (Periwinkle Iris)
- `--att-cobalt`: `#0033FF` (Electric Cobalt — Aksi Utama)
- `--att-ultra`: `#0600AB` (Deep Ultramarine — Hover & Kedalaman)
- `--att-midnight`: `#00033D` (Midnight Abyss — Panggung Gelap & Bento Workspace)

## 2. Arsitektur Dua Zona & Tema Toko Tanpa Coding
- **Zona A (Marketplace Publik `/`, `/etalase`, `/kreator-lokal`, `/dampak`):** Header *Search-First* dengan pemilih kecamatan, tipografi `Plus Jakarta Sans` + `Geist` + `Geist Mono`, Banner Komersial Kompak berornamen kristal 3D Attitude + Pita 8 Ikon Kategori, produk langsung tampil di layar pertama, serta *Floating Bottom Dock* di ponsel.
- **Zona B (Bento Dashboard 3 Peran `/umkm/*`, `/kreator`, `/admin`):** *Dark Bento Workspace* bawaan bergaya *Nexora × Helios × Alex OS* (`[data-workspace-theme="dark" | "light"]`) dengan *Greeting Banner* geometris, Jam WIB *Live*, kartu KPI *Sparkline*, *Smooth Dual-Spline Area Chart* ber-tooltip, cincin progres melingkar, dan *Bento Spotlight Rim*.
- **Studio Tema Toko UMKM (`/umkm/etalase` → `/etalase/[slug]`):** 4 paket tampilan siap pakai tanpa *coding* (`cobalt`, `midnight`, `kuliner`, `minimalis`) dengan *Live Theme Morphing*.

## 3. Koreografi Motion 120fps
Seluruh gerak berbasis `motion/react` & GPU (`transform`, `opacity`, `clip-path`, SVG `pathLength` / `strokeDashoffset`), bebas `transition: all`, dan menghormati `prefers-reduced-motion`.
