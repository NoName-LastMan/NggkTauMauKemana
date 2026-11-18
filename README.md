# Pasar Lokal Pintar 🌾

Platform Digital UMKM, Ekonomi Kreatif, dan Keputusan Usaha Berbasis Data.  
Disusun untuk mengikuti **Lomba Web Application Techcomfest 2027 (Politeknik Negeri Semarang)** — Sub-Tema 2: *Economy & Digital Empowerment (UMKM/Ekonomi Kreatif)*, terkait **SDG 8 — Decent Work and Economic Growth**.

---

## 🏛️ Arsitektur Sistem (Strict Decoupling)

Proyek ini menggunakan arsitektur **pemisahan mutlak (*Strict Decoupling*)** antara Frontend dan Backend:

```text
NggkTauMauKemana/
├── backend/            # Backend Service REST API (Golang)
│   ├── main.go         # Server entrypoint (Port 8080)
│   ├── config/         # Koneksi Database PostgreSQL (GORM)
│   ├── controllers/    # Handler API (Auth, Etalase, UMKM, Kreator, Supplier, SAW, Admin, Dampak)
│   ├── middleware/     # JWT Auth, Role-Based Access Control, CORS
│   ├── models/         # Struct GORM untuk 19 tabel PostgreSQL
│   ├── routes/         # Routing REST API (/api/v1/*)
│   ├── utils/          # Standard response envelope (JSend)
│   ├── go.mod
│   └── go.sum
│
├── frontend/           # Frontend Client (Next.js 16 + React 19)
│   ├── src/
│   │   ├── app/        # 23 Halaman Next.js App Router (Murni UI & Client Fetch)
│   │   ├── components/ # Komponen UI, Bento Grid, SAW Studio, Layout
│   │   ├── lib/        # API Client (`api-client.ts`), Auth Session (JWT)
│   │   └── styles/     # Tailwind CSS v4 & Semantic Design Tokens
│   ├── public/         # Aset statis & gambar etalase
│   ├── next.config.ts  # Next.js config & API Reverse Proxy rewrite
│   ├── package.json
│   └── tsconfig.json
│
├── prisma/             # Schema & Seeder Database PostgreSQL
│   ├── schema.prisma
│   └── seed.ts
│
├── .env                # Konfigurasi Environment
└── package.json        # Root workspace runner
```

---

## 🚀 Port & Layanan

| Komponen | Teknologi | URL / Port | Deskripsi |
| :--- | :--- | :--- | :--- |
| **Frontend** | Next.js 16 (React 19) | `http://localhost:3000` | Antarmuka pengguna responsif |
| **Backend REST API** | Golang (Go Fiber + GORM) | `http://localhost:8080` | REST API murni (`/api/v1/*`) |
| **Database** | PostgreSQL | `localhost:51214` | Basis data relasional (Prisma dev) |

---

## ⚡ Panduan Menjalankan Proyek (CachyOS / Linux)

### 1. Jalankan Database PostgreSQL
```bash
npx prisma dev -d
```

### 2. Jalankan Backend REST API (Golang)
```bash
# Opsi 1: Menggunakan script root
npm run backend:dev

# Opsi 2: Dari dalam folder backend
cd backend && go run main.go

# Opsi 3: Menjalankan biner hasil kompilasi
./backend/server
```

### 3. Jalankan Frontend (Next.js)
```bash
# Dari root:
npm run dev

# Atau dari dalam folder frontend:
cd frontend && npm run dev
```

Buka website di browser: 👉 **http://localhost:3000**

---

## 🔑 Akun Contoh untuk Demo / Penilaian Juri

Semua akun menggunakan kata sandi: `LokalPintar2026!`

| Peran | Email | Keterangan |
| :--- | :--- | :--- |
| **Admin** | `admin@pasarlokal.id` | Panel kurasi & verifikasi mitra UMKM/Kreator |
| **UMKM** | `andi@kopisenja.id` | Kedai Kopi & Roti Senja (Etalase, SAW Supplier & Kreator, Estimasi Stok) |
| **Kreator** | `tara@taraaksara.id` | Desainer Logo & Kemasan (Portofolio, Permintaan Jasa) |

---

## 📡 Daftar Endpoint REST API Utama (`/api/v1`)

### Autentikasi
- `POST /api/v1/auth/login` - Masuk dan terima JWT token
- `POST /api/v1/auth/register` - Pendaftaran UMKM / Kreator
- `GET /api/v1/auth/me` - Ambil profil pengguna aktif
- `POST /api/v1/auth/logout` - Keluar dari akun

### Pilar 1: Akses Pasar (Etalase Digital)
- `GET /api/v1/etalase` - Direktori etalase UMKM publik terverifikasi (filter kategori & lokasi)
- `GET /api/v1/etalase/:slug` - Detail etalase UMKM beserta produk aktif
- `POST /api/v1/etalase/:slug/kunjungan` - Pencatatan analitik kunjungan etalase

### Pilar 2: Ekonomi Kreatif (Bursa Jasa Kreator)
- `GET /api/v1/kreator/list` - Daftar kreator terverifikasi
- `POST /api/v1/umkm/permintaan-jasa` - Pengajuan brief jasa kreatif oleh UMKM
- `GET /api/v1/umkm/permintaan-jasa/:id` - Detail brief kebutuhan kreatif
- `PATCH /api/v1/umkm/permintaan-jasa` - Konfirmasi penyelesaian kerja sama & pemberian rating

### Pilar 3: Efisiensi Operasional (Supplier, Stok, SAW Engine)
- `GET /api/v1/umkm/supplier` - Daftar alternatif pemasok
- `POST /api/v1/umkm/supplier` - Tambah data supplier
- `PATCH /api/v1/umkm/supplier/:id` - Perbarui supplier
- `DELETE /api/v1/umkm/supplier/:id` - Hapus supplier
- `GET /api/v1/umkm/stok` - Riwayat estimasi stok harian (*what-if*)
- `POST /api/v1/umkm/stok` - Simpan kalkulasi estimasi stok
- `POST /api/v1/saw/commit` - Rekam komitmen keputusan SAW & audit log beralasan
- `GET /api/v1/umkm/riwayat` - Buku riwayat keputusan usaha berdasar data

### Admin & Dampak
- `GET /api/v1/admin/dashboard` - Ringkasan verifikasi dan moderasi
- `PATCH /api/v1/admin/verifikasi` - Verifikasi/tolak UMKM, Kreator, dan moderasi produk
- `GET /api/v1/dampak` - Statistik dampak lokal transparan
