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

**Pasar Lokal Pintar** menghubungkan **pelaku UMKM**, **pembeli sekitar**, dan **kreator kreatif lokal** dalam satu ekosistem terverifikasi yang transparan dan bebas potongan biaya:

- **0% Komisi & Non-Transaksional:** Tidak ada keranjang belanja, *checkout*, atau *escrow*. Pembeli dan kreator terhubung langsung ke WhatsApp resmi pemilik usaha.
- **Keputusan Transparan (*Explainable SAW*):** Metode *Simple Additive Weighting* (SAW) menyaring syarat wajib terlebih dahulu sebelum menormalkan kriteria (*Cost* `min/x` & *Benefit* `x/max`), lengkap dengan uji sensitivitas bobot dan titik balik (*tipping point*).
- **Kendali Penuh Pemilik Usaha:** Sistem memberi rekomendasi objektif, tetapi keputusan akhir tetap di tangan UMKM. Pemilihan di luar peringkat #1 dicatat bersama alasannya di Buku Riwayat Keputusan.

---

## Tiga Pilar & Fitur Unggulan

| Pilar | Fitur Utama | Nilai Tambah Inovatif |
| :--- | :--- | :--- |
| **01. Akses Pasar (Etalase UMKM)** | Marketplace *search-first* (`/`, `/etalase`), detail etalase (`/etalase/[slug]`), kontak WhatsApp multi-item (0% komisi), simpan favorit, *Mobile Bottom Dock*. | **Studio Paket Tema & Desain Toko Tanpa Coding** (`Cobalt Modern`, `Midnight Boutique`, `Blush Kuliner`, `Galeri Bersih`), **Peta Klaster SVG**, & **Studio Poster QR Meja Kasir**. |
| **02. Ekonomi Kreatif (Bursa Kreator Dua Arah)** | Galeri kreator publik (`/kreator-lokal`), **Paket Layanan (*Gigs*)**, **Bursa Brief Terbuka UMKM**, **Proposal Penawaran Kreator**, dan penilaian kesesuaian portofolio (1–5). | **SAW Robustness Meter (±15%) & Titik Balik**, **Grafik Radar & Matriks Normalisasi**, **MoU 1-Halaman Siap Cetak** (*Decent Work* SDG 8), serta pembaruan `ratingHistori` otomatis. |
| **03. Efisiensi Operasional & Bento Dashboard** | **Bento Dashboard (Mode Malam & Terang)** untuk UMKM, Kreator, & Admin dengan grafik gelombang ganda hidup (`SmoothSplineAreaChart`) dan kartu KPI *sparkline*. | **Simulasi Stok Harian (What-If)** + proyeksi **Modal HPP & Laba Kotor**, Buku Riwayat & Evaluasi Pasca-Keputusan (`/umkm/riwayat`), serta Laporan Dampak SDG 8 (`/dampak`). |

---

## Cara Kerja & Alur Kerja Ekosistem (*End-to-End Workflow*)

```mermaid
flowchart TD
    subgraph P1["1. Alur Pembeli & Etalase UMKM (0% Komisi)"]
      B1["Pembeli cari produk / kecamatan"] --> B2["Buka Toko Bertema (/etalase/slug) atau Scan QR Kasir"]
      B2 --> B3["Klik + Catat pada menu pilihan"]
      B3 --> B4["Kirim daftar pesanan langsung ke WhatsApp Pemilik"]
    end

    subgraph P2["2. Alur Dua Arah UMKM <-> Kreator & Metode SAW"]
      U1["UMKM buat Brief Kebutuhan Jasa"] --> M1["Tampil di Bursa Brief Terbuka Kreator"]
      M1 --> K1["Kreator kirim Proposal Harga & Estimasi"]
      K1 --> U2["UMKM terima Proposal ATAU bandingkan via SAW"]
      U1 -->|"Penyaringan syarat wajib + Normalisasi SAW"| U2
      U2 --> K2["Kreator konfirmasi & koordinasi via WhatsApp + MoU"]
      K2 --> U3["Pekerjaan selesai -> Rating memperbarui skor SAW otomatis"]
    end

    subgraph P3["3. Alur Operasional & Tata Kelola"]
      O1["UMKM bandingkan Pemasok via SAW & hitung Stok Harian"] --> O2["Tercatat di Buku Riwayat Keputusan"]
      A1["Kurator Admin verifikasi UMKM/Kreator & pantau Kesenjangan Kecamatan"] --> A2["Metrik terpublikasi di Laporan Dampak SDG 8 (/dampak)"]
    end
```

---

## Arsitektur Sistem (*Strict Decoupling*)

Frontend dan Backend dipisahkan penuh sebagai dua layanan independen yang berkomunikasi melalui REST API terstandar (JSend) dan reverse proxy Next.js:

```mermaid
flowchart LR
    B["Browser / PWA Client"] -->|"HTTP/HTTPS + HttpOnly Cookie"| FE["Frontend Next.js 16 (Port 3000)\nApp Router, SAW Engine, Canvas Compressor"]
    FE -->|"Rewrite /api/* & /uploads/*"| BE["Backend Go Fiber (Port 8080)\nJWT HMAC-SHA256, RBAC, Rate Limit, Magic-Bytes Upload"]
    BE -->|"GORM Connection Pool"| DB[("PostgreSQL (Port 51214)\nSkema & Seeder Prisma 7")]
```

### Struktur Direktori

```text
Pasar Lokal Pintar/
├── backend/                   # Backend REST API (Golang + Go Fiber + GORM)
│   ├── main.go                # Entrypoint HTTP server, CORS, static /uploads
│   ├── config/database.go     # Koneksi PostgreSQL + connection pool
│   ├── controllers/           # Auth, Etalase, UMKM, Kreator, Permintaan, Supplier, Stok, SAW, Admin, Dampak, Upload
│   ├── middleware/            # JWT HMAC-SHA256, RBAC, RequireVerified, IP Rate Limiter + unit tests
│   ├── models/models.go       # Struct GORM tabel PostgreSQL
│   ├── routes/routes.go       # Definisi seluruh endpoint /api/v1/*
│   ├── utils/                 # Envelope JSend & Slugify + unit tests
│   └── API.md                 # Referensi lengkap seluruh endpoint REST API (/api/v1/*)
├── frontend/                  # Frontend Web App (Next.js 16 + React 19 + Tailwind CSS v4)
│   ├── src/app/               # 25 rute App Router (publik, UMKM, Kreator, Admin, icon.svg, manifest.ts)
│   ├── src/components/        # Landing, Etalase, SAW Studio, Operations, History, Impact, Admin, UI
│   ├── src/lib/               # SAW Engine & Sensitivity, Smart Brief Agreement, CSV, Image Compressor, JWT Token
│   ├── src/styles/            # Token semantik OKLCH & base.css (Editorial Warm Nusantara)
│   ├── public/images/         # 6 aset fotografi lokal teroptimasi (mozjpeg progresif)
│   └── next.config.ts         # Cache Components, AVIF/WebP & reverse proxy ke Backend Go
├── prisma/                    # Skema PostgreSQL & seeder data demo
│   ├── schema.prisma          # Output Prisma Client ke ./generated
│   └── seed.ts                # Seeder UMKM, Kreator, Admin, Supplier, Brief, dan riwayat SAW
├── .github/workflows/ci.yml   # GitHub Actions CI (Go test/build + Frontend test/lint/build)
├── DESIGN.md                  # Panduan sistem desain Visual & Tipografi v3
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
| **Pengujian & Kualitas** | Vitest (`frontend`), Go `testing` (`backend`), ESLint 9 (`eslint-config-next`), GitHub Actions CI |

---

## Panduan Menjalankan Proyek (Quick Start)

### Prasyarat
- **Node.js** `>= 20` dan **npm**
- **Go** `>= 1.23`
- **PostgreSQL** (dapat dijalankan instan lewat `npm run db:dev`)

### 1. Konfigurasi Environment
Salin `.env.example` menjadi `.env` di root proyek lalu sesuaikan bila perlu:

```bash
cp .env.example .env
```

| Variabel | Default Lokal | Keterangan |
| :--- | :--- | :--- |
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:51214/template1?sslmode=disable` | Koneksi PostgreSQL untuk Backend Go & Prisma |
| `SESSION_SECRET` | *(dev fallback)* | Kunci penandatangan JWT HS256 (**wajib disetel** di production; fail-closed bila kosong) |
| `CORS_ORIGINS` | `http://localhost:3000, http://127.0.0.1:3000` | Daftar origin frontend yang diizinkan |
| `BACKEND_INTERNAL_URL` | `http://localhost:8080` | Target reverse proxy Next.js (`/api/*`, `/uploads/*`) |
| `APP_ENV` / `COOKIE_SECURE` | *(kosong di lokal)* | Set `APP_ENV=production` & `COOKIE_SECURE=true` saat deploy HTTPS |

### 2. Siapkan Database & Data Demo
```bash
npm install               # Pasang tooling Prisma & seeder di root
npm run db:dev            # Jalankan PostgreSQL lokal (Prisma Dev)
npm run db:generate       # Generate Prisma Client ke prisma/generated/
npm run db:push           # Terapkan skema tabel ke PostgreSQL
npm run db:seed           # Isi data contoh UMKM, Kreator, Admin, Supplier & SAW
```

### 3. Jalankan Backend REST API (Golang)
```bash
cd backend
go run main.go
# Server berjalan di http://localhost:8080 (cek http://localhost:8080/health)
```

### 4. Jalankan Frontend Web App (Next.js 16)
```bash
cd frontend
npm install
npm run dev
# Aplikasi terbuka di http://localhost:3000
```

---

## Akun Demo & Skenario Penilaian Juri

Halaman `/masuk` menyediakan **tombol login instan 1-klik** untuk tiga peran utama (sandi seluruh akun demo: `LokalPintar2026!`):

| Peran | Email | Ruang Kerja & Fokus Pengujian |
| :--- | :--- | :--- |
| **UMKM** | `andi@kopisenja.id` | Kedai Kopi & Roti Senja — Etalase + Poster QR (`/umkm/etalase`), Bursa Kreator SAW + Titik Balik + MoU (`/umkm/kreator/permintaan-baru`), SAW Supplier (`/umkm/supplier/rekomendasi`), Simulasi Stok + HPP (`/umkm/stok`), Buku Riwayat (`/umkm/riwayat`). |
| **Kreator** | `rina@studiokarsa.id` | Studio Karsa Rina (juga tersedia `tara@taraaksara.id`) — Manajemen kapasitas, tarif, galeri portofolio (tambah/unggah/hapus), dan daftar permintaan UMKM yang menunjuk studio (`/kreator`). |
| **Admin** | `admin@pasarlokal.id` | Kurasi verifikasi UMKM/Kreator (`MENUNGGU`, `TERVERIFIKASI`, `DITOLAK`), moderasi produk etalase, serta pengelolaan master kategori & wilayah (`/admin`). |

**Alur Demo Cepat (3 Menit):**
1. **Beranda (`/`)**: Geser bobot di playground SAW dan klik **Uji Titik Balik** untuk melihat peringkat #1 bergeser seketika.
2. **Direktori (`/etalase`) & Dampak (`/dampak`)**: Buka **Peta Klaster**, klik kecamatan, jelajahi detail etalase + QR Code, lalu lihat grafik dampak, slider *Before/After*, dan ekspor CSV/PDF.
3. **Ruang Kerja UMKM (`/masuk` → 1-Klik Pak Andi)**: Uji **Studio Poster Meja Kasir QR**, jalankan pemilihan kreator/supplier SAW beserta **Brief WA & MoU 1-Halaman**, serta simulasi stok + proyeksi laba HPP.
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
  ```bash
  # Frontend (Vitest: SAW + Sensitivity, JWT Token, Validators, Client API, CSV)
  npm --prefix frontend test
  npm --prefix frontend run lint
  npm --prefix frontend run build

  # Backend (Go unit test: JWT Auth, Production Secret Fail-Closed, Rate Limiter, Slugify, Upload Magic Bytes)
  cd backend && go test ./...
  ```
- **CI Guardrails:** Terkonfigurasi di `.github/workflows/ci.yml` untuk menjalankan `go test`/`go build` dan `npm test`/`lint`/`build` secara otomatis di setiap push maupun pull request.
