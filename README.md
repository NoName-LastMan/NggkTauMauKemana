# Pasar Lokal Pintar

**Platform Digital UMKM, Ekonomi Kreatif Lokal, dan Sistem Pendukung Keputusan Usaha Berbasis Data (SAW).**

Disusun untuk **Lomba Web Application Techcomfest 2027 (Politeknik Negeri Semarang)** — Sub-Tema 2: *Economy & Digital Empowerment (UMKM / Ekonomi Kreatif)*, mendukung **SDG 8 — Decent Work and Economic Growth**.

![Next.js 16](https://img.shields.io/badge/Next.js-16.4-000000?style=flat-square&logo=next.js)
![React 19](https://img.shields.io/badge/React-19.3-20232A?style=flat-square&logo=react)
![Go Fiber](https://img.shields.io/badge/Go_Fiber-v2-00ADD8?style=flat-square&logo=go)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma_7_%2B_GORM-336791?style=flat-square&logo=postgresql)
![CI](https://img.shields.io/badge/CI-GitHub_Actions-1C6B43?style=flat-square&logo=githubactions)

---

## Ringkasan & Prinsip Platform

**Pasar Lokal Pintar** memisahkan pengalaman pengguna secara tegas menjadi **dua jalur publik** dan **tiga ruang kerja terverifikasi** tanpa potongan biaya:

- **Jalur Pembeli Warga (`/`, `/etalase`, `/etalase/[slug]`):** Fokus 100% belanja produk tetangga (*Kuliner, Kopi, Kue, Jamu, Wastra, Kriya*) melalui banner kompak 6 kategori, **Katalog Belanja Langsung** (`#katalog-belanja` dengan search, kategori & kecamatan), **4 Koleksi Tematik + Chip Kebutuhan** (`#katalog-beranda`), **10 Paket Tema Toko Tanpa Coding**, dan **Laci WhatsApp 0% Komisi** tanpa checkout atau escrow.
- **Jalur Naik Kelas UMKM & Kreator (`/untuk-umkm`, `/kreator-lokal`, `/kreator-lokal/[id]`):** Dimulai dari Hero + **Navigasi Cepat Fasilitas**, **4 Fasilitas Gratis untuk UMKM**, **Galeri Transformasi Sebelum vs Sesudah**, **Studio Interaktif 10 Tema Toko**, **Playground SAW**, hingga **Diagnosa Kesiapan Usaha 30 Detik**, terhubung ke **Seleksi Kreator Pintar (*Explainable SAW* + Radar & Matriks Top-3)** dan detail studio kreator dengan Lightbox portofolio serta pemilihan paket jasa kontekstual.
- **Keputusan Transparan (*Explainable SAW*):** Metode *Simple Additive Weighting* (SAW) menyaring syarat wajib terlebih dahulu sebelum menormalkan kriteria (*Cost* `min/x` & *Benefit* `x/max`), lengkap dengan uji sensitivitas bobot (`±15%`) dan titik balik (*tipping point*).

---

## Tiga Pilar & Fitur Unggulan

| Pilar | Fitur Utama | Nilai Tambah Inovatif |
| :--- | :--- | :--- |
| **01. Akses Pasar Pelanggan (`/`, `/etalase`)** | Beranda pelanggan 0% komisi (banner 6 kategori, katalog belanja langsung berfilter search/kategori/kecamatan, koleksi tematik & chip kebutuhan), direktori toko + Peta Klaster SVG, detail toko (`/etalase/[slug]`), Laci WhatsApp multi-item, & *Mobile Bottom Dock*. | **10 Paket Tema Toko Instan Tanpa Coding** (`Cobalt Modern`, `Midnight Boutique`, `Blush Kuliner`, `Galeri Bersih`, `Brutalist`, `Sky Cerulean`, `Nusantara`, `Matcha Organik`, dll.), **Studio Poster QR Meja Kasir**, & pratinjau tema *live*. |
| **02. Ekonomi Kreatif & Peningkatan Kualitas (`/untuk-umkm`, `/kreator-lokal`)** | **4 Fasilitas Gratis UMKM**, **Kuis Diagnosa 30 Detik** (4 dimensi kualitas), Galeri Kreator Pintar + **Modal Bandingkan Top 3 (SAW)**, **Detail Studio (`/kreator-lokal/[id]`)** dengan Lightbox portofolio & pemilih paket, serta Bursa Brief 2 Arah. | **Prefill Brief Kontekstual** dari diagnosa/paket kreator, **SAW Robustness Meter (±15%) & Titik Balik**, **MoU 1-Halaman Siap Cetak** (*Decent Work* SDG 8), & pembaruan `ratingHistori` otomatis. |
| **03. Ruang Kerja Terstruktur (`/umkm`, `/kreator`, `/admin`)** | **Kokpit UMKM 3 Tahap Naik Kelas** + 4 tab kerja harian, **Studio Kreator 4-Tab** (`Ringkasan & SAW`, `Pesanan Masuk`, `Bursa Brief`, `Paket & Portofolio`), & **Panel Kurator Admin**. | **Simulasi Stok Harian (What-If)** + proyeksi **Modal HPP & Laba Kotor**, perbandingan pemasok via SAW, Buku Riwayat Keputusan (`/umkm/riwayat`), & **Laporan Dampak SDG 8** (`/dampak`) siap ekspor CSV/PDF. |

---

## Cara Kerja & Alur Kerja Ekosistem (*End-to-End Workflow*)

```mermaid
flowchart TD
    START["Pengunjung Website"] --> P1["JALUR 1: PEMBELI WARGA (/)"]
    START --> P2["JALUR 2: NAIK KELAS UMKM & KREATOR (/untuk-umkm)"]

    subgraph BUYER["1. Alur Pembeli & Etalase UMKM (0% Komisi)"]
      P1 --> B1["Filter Produk Kategori & Kecamatan di / atau /etalase"]
      B1 --> B2["Buka Toko 10 Tema (/etalase/slug) atau Scan QR Kasir"]
      B2 --> B3["Catat ke Laci WA -> Kirim Pesanan Langsung ke WA Pemilik"]
    end

    subgraph QUALITY["2. Alur Peningkatan Kualitas UMKM <-> Kreator (Sadar-Peran)"]
      P2 --> Q1["4 Fasilitas Gratis, Bukti Transformasi, 10 Tema & Diagnosa 30 Detik"]
      Q1 --> KD["Galeri Kreator Pintar (/kreator-lokal) + Modal Top-3 SAW"]
      KD --> KDET["Detail Studio, Lightbox Karya & Paket (/kreator-lokal/id)"]
      KDET -->|"UMKM Terverifikasi (Prefill Paket)"| U1["Wizard Brief Terpandu (/umkm/kreator/permintaan-baru)"]
      U1 --> U2["Terima Proposal Kreator ATAU Bandingkan SAW + MoU 1-Halaman"]
      U2 --> U3["Kolaborasi Selesai -> Rating Memperbarui Skor Kreator"]
    end

    subgraph WORKSPACE["3. Ruang Kerja 3 Peran"]
      UM["Kokpit UMKM (/umkm): Peta 3 Tahap + 4 Tab Harian"]
      KR["Studio Kreator (/kreator): 4 Tab Kerja Fokus"]
      AD["Panel Kurator Admin (/admin) -> Publikasi Dampak SDG 8 (/dampak)"]
    end
```

---

## Arsitektur Sistem (*Strict Decoupling*)

Frontend dan Backend dipisahkan penuh sebagai dua layanan independen yang berkomunikasi melalui REST API terstandar (JSend) dan reverse proxy Next.js:

```mermaid
flowchart LR
    B["Browser / PWA Client"] -->|"HTTP/HTTPS + HttpOnly Cookie"| FE["Frontend Next.js 16 (Port 3000)\nApp Router, SAW Engine, Readiness Quiz"]
    FE -->|"Rewrite /api/* & /uploads/*"| BE["Backend Go Fiber (Port 8080)\nJWT HMAC-SHA256, RBAC, Rate Limit, Magic-Bytes Upload"]
    BE -->|"GORM Connection Pool"| DB[("PostgreSQL (Port 51214)\nSkema & Seeder Prisma 7")]
```

### Struktur Direktori

```text
Pasar Lokal Pintar/
├── backend/                   # Backend REST API (Golang + Go Fiber + GORM)
│   ├── main.go                # Entrypoint HTTP server, CORS, static /uploads
│   ├── config/database.go     # Koneksi PostgreSQL + connection pool
│   ├── controllers/           # Auth, Etalase, UMKM, Kreator, Permintaan, Supplier, Stok, SAW, Admin, Dampak, Upload + unit tests
│   ├── middleware/            # JWT HMAC-SHA256, RBAC, RequireVerified, IP Rate Limiter + unit tests
│   ├── models/models.go       # Struct GORM tabel PostgreSQL
│   ├── routes/routes.go       # Definisi seluruh endpoint /api/v1/*
│   ├── utils/                 # Envelope JSend & Slugify + unit tests
│   └── API.md                 # Referensi lengkap seluruh endpoint REST API (/api/v1/*)
├── frontend/                  # Frontend Web App (Next.js 16 + React 19 + Tailwind CSS v4)
│   ├── src/app/               # 31 rute App Router (22 halaman + API proxy, OG image, sitemap, robots, manifest)
│   ├── src/components/        # Landing, Etalase, Kreator Detail & 4-Tab Studio, UMKM 3-Stage Cockpit, SAW Studio, UI
│   ├── src/lib/               # SAW Engine, Readiness Quiz, Smart Sort, Featured Products, WaBag Store, Auth (session cache, workspace, JWT), CSV
│   ├── src/styles/            # Token CSS Attitude Cobalt + Sky + Brutalist Stone & base.css
│   ├── public/images/         # Aset fotografi lokal teroptimasi
│   └── next.config.ts         # Cache Components, AVIF/WebP & reverse proxy ke Backend Go
├── prisma/                    # Skema PostgreSQL & seeder data demo
│   ├── schema.prisma          # Output Prisma Client ke ./generated
│   └── seed.ts                # Seeder UMKM, Kreator, Admin, Supplier, Brief, Layanan & riwayat SAW
├── docs/superpowers/          # Spesifikasi desain & rencana implementasi bertahap
├── dev.ps1                    # Runner 1-perintah cepat untuk Windows PowerShell
├── dev.sh                     # Runner 1-perintah untuk Linux / macOS / Git Bash
├── DESIGN.md                  # Panduan sistem desain Visual, Tema & Koreografi Motion 120fps
├── prisma7.config.ts          # Konfigurasi Prisma 7 CLI
├── .env.example               # Template konfigurasi environment
└── package.json               # Skrip runner workspace & tooling Prisma seeder
```

---

## Tech Stack

| Lapisan | Teknologi |
| :--- | :--- |
| **Frontend** | Next.js 16.4 (App Router, Turbopack), React 19.3, TypeScript 5, Tailwind CSS v4, Motion (`motion/react`), Phosphor Icons, `qrcode.react` |
| **Backend API** | Go (Fiber v2), GORM, `golang-jwt/jwt/v5`, `bcrypt`, `google/uuid` |
| **Database & Seeder** | PostgreSQL, Prisma 7 (`@prisma/adapter-pg`, `tsx`) |
| **Pengujian & Kualitas** | Vitest (`frontend`, 18 file / 63 tests), Go `testing` (`backend` controllers, middleware, utils), ESLint 9 (`eslint-config-next`), TypeScript `tsc`, GitHub Actions CI |

---

## Panduan Menjalankan Proyek (Quick Start)

### Prasyarat
- **Node.js** `>= 20` dan **npm**
- **Go** `>= 1.23`
- **PostgreSQL** (otomatis dijalankan lewat `prisma dev`)

### Cara Tercepat: 1 Perintah Otomatis

**Windows (PowerShell):**
```powershell
.\dev.ps1
```
*(Skrip otomatis menyalin `.env` jika belum ada, memuat `SESSION_SECRET`, menjalankan PostgreSQL lokal, mengecek skema & seed, membangun `backend/server.exe` hanya jika ada perubahan kode Go, dan menyalakan Backend `:8080` + Frontend `:3000`.)*

Opsi tambahan PowerShell:
- `.\dev.ps1 -KillPorts` — hentikan proses lama yang menahan port `3000`/`8080` lalu jalankan ulang.
- `.\dev.ps1 -SetupDb` — paksa sinkronisasi `db:push` dan `db:seed`.
- `.\dev.ps1 -ResetDb` — reset database dev lokal dan isi ulang data demo `v1`.
- `.\dev.ps1 -RebuildBackend` — bangun ulang binary `backend/server.exe`.

**Linux / macOS / Git Bash:**
```bash
chmod +x dev.sh && ./dev.sh
```

> **Catatan Jalankan Manual Tanpa `dev.ps1`/`dev.sh`:**
> Pastikan isi `.env` (khususnya `SESSION_SECRET`) ikut dimuat ke environment terminal Frontend agar cookie login terbaca oleh Next.js; Backend Go sudah mengaktifkan `PreferSimpleProtocol: true` dan pool koneksi otomatis (`maxOpen=1, maxIdle=1`) saat mendeteksi port `prisma dev` lokal (`51214`).

### Konfigurasi Environment (`.env`)

| Variabel | Default Lokal | Keterangan |
| :--- | :--- | :--- |
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:51214/template1?sslmode=disable` | Koneksi PostgreSQL untuk Backend Go & Prisma |
| `SESSION_SECRET` | *(dev fallback)* | Kunci penandatangan JWT HS256 (**wajib disetel** & sama antara Backend + Frontend) |
| `CORS_ORIGINS` | `http://localhost:3000, http://127.0.0.1:3000` | Daftar origin frontend yang diizinkan |
| `BACKEND_INTERNAL_URL` | `http://localhost:8080` | Target reverse proxy Next.js (`/api/*`, `/uploads/*`) |
| `APP_ENV` / `COOKIE_SECURE` | *(kosong di lokal)* | Set `APP_ENV=production` & `COOKIE_SECURE=true` saat deploy HTTPS |

---

## Akun Demo & Skenario Penilaian Juri

Halaman `/masuk` menyediakan **tombol login instan 1-klik** untuk tiga peran utama (sandi seluruh akun demo: `LokalPintar2026!`):

| Peran | Email | Ruang Kerja & Fokus Pengujian |
| :--- | :--- | :--- |
| **UMKM** | `andi@kopisenja.id` | **Kokpit 3 Tahap UMKM (`/umkm`)** — 4 tab harian (*Prioritas & Tren*, *Stok Menu Cepat*, *Kolaborasi & SAW*, *Poster Promo & QR*), Studio 10 Tema (`/umkm/etalase`), Bursa Kreator SAW + MoU (`/umkm/kreator/permintaan-baru`), SAW Supplier, Simulasi Stok + HPP, Buku Riwayat. |
| **Kreator** | `rina@studiokarsa.id` | **Studio Kreator 4-Tab (`/kreator`)** — *Ringkasan & SAW*, *Pesanan Masuk UMKM*, *Bursa Brief Terbuka*, *Paket & Portofolio*, + pratinjau halaman publik `/kreator-lokal/[id]` (juga tersedia `tara@taraaksara.id`). |
| **Admin** | `admin@pasarlokal.id` | Kurasi verifikasi UMKM/Kreator (`MENUNGGU`, `TERVERIFIKASI`, `DITOLAK`), moderasi produk etalase, serta pengelolaan master kategori & wilayah (`/admin`). |

**Alur Demo Cepat (3 Menit):**
1. **Beranda Pelanggan (`/`) & Katalog (`/etalase`):** Saring produk unggulan berdasarkan kategori & kecamatan, klik **+ Catat WA** ke Laci Pesanan 0% komisi, dan uji pergantian tema toko di `/etalase/[slug]`.
2. **Ruang UMKM & Diagnosa (`/untuk-umkm` → `/kreator-lokal`):** Isi **Kuis Diagnosa 30 Detik**, lanjut ke Galeri Kreator Pintar (**Mode SAW + Bandingkan Top 3 Radar/Matriks**), buka **`/kreator-lokal/[id]`** untuk melihat Lightbox portofolio & memilih paket layanan.
3. **Ruang Kerja Terverifikasi (`/masuk` → 1-Klik Pak Andi & Mbak Rina):** Tunjukkan prefill brief otomatis di `/umkm`, **Kokpit 3 Tahap & Poster QR** di `/umkm`, **Studio 4-Tab** di `/kreator`, dan **Laporan Dampak SDG 8** (`/dampak`).
4. **Tekan `Ctrl + K`** di halaman mana pun untuk membuka **Command Palette** navigasi cepat antar-rute.

---

## Ringkasan Endpoint REST API (`/api/v1`)

> Dokumentasi lengkap seluruh endpoint (parameter query, contoh request body, respons, dan kode error) tersedia di [`backend/API.md`](backend/API.md).

| Grup | Endpoint | Akses |
| :--- | :--- | :--- |
| **Autentikasi** | `POST /auth/login` *(rate-limited)*, `POST /auth/register` *(rate-limited)*, `POST /auth/logout`, `GET /auth/me`, `POST /auth/ajukan-ulang` | Publik / Terautentikasi |
| **Publik & Etalase** | `GET /master/kategori`, `GET /master/lokasi`, `GET /dampak`, `GET /etalase`, `GET /etalase/:slug`, `POST /etalase/:slug/kunjungan` *(rate-limited)*, `GET /kreator/list`, `GET /kreator/:id`, `GET /kreator/:id/layanan` | Publik |
| **Upload Media** | `POST /upload` *(magic bytes JPEG/PNG/WebP, maks 2 MB, rate-limited)* | UMKM & Kreator `TERVERIFIKASI` |
| **Ruang UMKM** | `GET /umkm/dashboard`, `PATCH /umkm/etalase`, `GET/POST/PATCH/DELETE /umkm/produk`, `GET/POST/PATCH/DELETE /umkm/supplier`, `GET/POST /umkm/stok`, `GET/POST/PATCH /umkm/permintaan-jasa`, `GET /umkm/permintaan-jasa/:id`, `GET /umkm/permintaan-jasa/:id/penawaran`, `POST /umkm/permintaan-jasa/:id/terima-penawaran`, `POST /umkm/saw/commit` *(alias `/saw/commit`)*, `GET /umkm/riwayat`, `PATCH /umkm/riwayat/:id/evaluasi` | `UMKM` + `TERVERIFIKASI` |
| **Ruang Kreator** | `GET /kreator/dashboard`, `PUT/PATCH /kreator/profil`, `POST /kreator/portofolio`, `DELETE /kreator/portofolio/:id`, `GET/POST/PATCH/DELETE /kreator/layanan`, `GET /kreator/brief-terbuka`, `GET/POST /kreator/penawaran`, `PATCH /kreator/permintaan/:id/tanggapan` | `KREATOR` + `TERVERIFIKASI` |
| **Panel Admin** | `GET /admin/dashboard`, `PATCH /admin/verifikasi`, `POST/DELETE /admin/master` | `ADMIN` |

---

## Keamanan, Pengujian & CI

- **Keamanan Lapis Ganda:** Verifikasi JWT HMAC-SHA256 (*constant-time* `timingSafeEqual`, fail-closed di production), cookie `HttpOnly` + `Path=/` + `SameSite=Lax` + `Secure` adaptif HTTPS, pemisahan peran RBAC + middleware `RequireVerified`, pembatasan laju permintaan per IP, validasi magic bytes untuk unggahan gambar, sanitasi tautan kontak anti-XSS, proteksi *CSV formula injection*, serta penguncian status brief final (`SELESAI`/`BATAL`).
- **Pengujian Otomatis:**
  ```powershell
  # Frontend (Vitest 63 tests: SAW + Readiness Quiz + Smart Sort + Featured Products + Auth Workspace + JWT + CSV)
  npm --prefix frontend test
  ./frontend/node_modules/.bin/tsc -p frontend/tsconfig.json --noEmit
  npm --prefix frontend run lint
  npm --prefix frontend run build

  # Backend (Go unit test & vet: Auth DB Error, Bursa Kreator Flow, JWT Auth, Rate Limiter, Slugify, Upload Magic Bytes)
  cd backend && go test ./... && go vet ./... && go build ./...
  ```
- **CI Guardrails:** Terkonfigurasi di `.github/workflows/ci.yml` untuk menjalankan `go test`/`go build` dan `npm test`/`lint`/`build` secara otomatis di setiap push maupun pull request.
