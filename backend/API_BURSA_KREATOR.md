# Panduan API Bursa Kreator & Pesanan Jasa (`/api/v1`)

> **Referensi Lengkap Seluruh 40 Endpoint (termasuk Auth, Master, Dampak, Upload, Profil, & Admin):** lihat [docs/API_REFERENCE.md](../docs/API_REFERENCE.md).

Dokumen ini merinci kontrak endpoint **Bursa Kreator & Pesanan Jasa** di **Pasar Lokal Pintar** (arsitektur 11 tabel PostgreSQL), mematuhi aturan bisnis inti:
- **0% Komisi & Non-Transaksional:** Tidak ada pembayaran/checkout/escrow di sistem. Kesepakatan dilanjutkan langsung via WhatsApp dengan MoU 1-halaman.
- **Berbasis Verifikasi (`RequireVerified`):** Hanya UMKM dan Kreator berstatus `TERVERIFIKASI` yang dapat membuat pesanan/brief, mengirim penawaran, atau tayang di katalog publik.
- **Pemisahan Namespace Tegas:** Seluruh katalog publik berada di `/api/v1/jasa/*`, ruang pembeli di `/api/v1/umkm/*`, dan ruang penjual di `/api/v1/kreator/*`.

---

## 1. Alur Kerja Dua Arah (`BRIEF` & `PAKET_LANGSUNG`)

```mermaid
flowchart LR
    K1["Kreator buat Paket Jasa\n(POST /kreator/layanan)"] --> P["Tayang di Katalog Publik\n(GET /jasa & GET /jasa/kreator/:id)"]
    P -->|"UMKM pesan langsung\n(POST /umkm/permintaan-jasa + layananId)"| PL["PAKET_LANGSUNG\nStatus: DIPILIH"]
    U1["UMKM buat Brief Terbuka\n(POST /umkm/permintaan-jasa)"] --> B["Masuk Bursa Brief\n(GET /kreator/brief-terbuka)"]
    B --> K2["Kreator kirim Proposal\n(POST /kreator/penawaran)"]
    K2 --> U2["UMKM terima Proposal\n(POST /umkm/permintaan-jasa/:id/terima-penawaran)"]
    U2 --> K3["Kreator tanggapi\n(PATCH /kreator/permintaan/:id/tanggapan)"]
    PL --> K3
    K3 -->|"TERIMA -> DIKERJAKAN"| U3["UMKM catat hasil & rating\n(PATCH /umkm/permintaan-jasa)"]
```

---

## 2. Format Standar Respons & Autentikasi

- **Autentikasi:** Cookie `HttpOnly` (`plp_token`) atau header `Authorization: Bearer <token>`.
- **Sukses:** `{ "success": true, "message": "...", "data": { ... } }`
- **Error:** `{ "success": false, "error": { "code": "...", "message": "..." } }`

---

## 3. Endpoint Katalog Publik (`/api/v1/jasa` — Tanpa Login)

### 3.1 Katalog Paket Jasa Aktif
`GET /api/v1/jasa`

**Query Parameters (opsional):**
- `q` — pencarian pada `judul`, `deskripsi`, atau `namaStudio`
- `kategori` — slug atau ID kategori kreator
- `lokasi` — ID lokasi kecamatan
- `maxHarga` — batas atas `harga` paket (integer)

**Response:** Array `LayananKreator` (`aktif = true`, kreator `TERVERIFIKASI`) dengan preload `kreator.kategori`, `kreator.lokasi`, dan `kreator.portofolio`.

### 3.2 Daftar Kreator Terverifikasi
`GET /api/v1/jasa/kreator`

**Query Parameters (opsional):**
- `q`, `kategori` (slug), `lokasi` (id), `maxHarga`, `maxHari`, `tersedia` (`true`), `sort` (`rating` | `termurah` | `tercepat` | `terbaru`)

**Response:** Array `Kreator` terverifikasi dengan preload `kategori`, `lokasi`, `portofolio`, dan `layanan` aktif.

### 3.3 Profil Lengkap Kreator + Ulasan Terverifikasi
`GET /api/v1/jasa/kreator/:id`

**Response `data`:**
```json
{
  "kreator": { "...data Kreator, kategori, lokasi, portofolio, layanan aktif..." },
  "totalSelesai": 4,
  "totalUlasan": 4,
  "ulasan": [
    {
      "id": "his_...",
      "rating": 5,
      "catatan": "Foto produk sangat rapi",
      "dicatatPada": "2026-11-20T10:00:00Z",
      "umkm": { "id": "...", "namaUsaha": "Kopi Senja", "lokasiId": "..." }
    }
  ]
}
```
> Error `404 NOT_FOUND` jika kreator tidak ditemukan atau belum `TERVERIFIKASI`.

### 3.4 Paket Layanan Publik Kreator
`GET /api/v1/jasa/kreator/:id/layanan`

Mengembalikan array `LayananKreator` yang `aktif = true` milik kreator `:id`, diurutkan dari `harga` termurah.

---

## 4. Endpoint Khusus Kreator (`Role: KREATOR` + `TERVERIFIKASI`)

### 4.1 Manajemen Paket Layanan (*Gigs*)
- `GET /api/v1/kreator/layanan` — Daftar semua paket milik kreator login (aktif & nonaktif).
- `POST /api/v1/kreator/layanan` — Tambah paket baru.
```json
{
  "judul": "Paket Foto Menu Kopi",
  "deskripsi": "10 foto produk pencahayaan studio siap unggah IG & katalog",
  "deliverables": "10 foto HD, color grading, 2x revisi minor",
  "harga": 180000,
  "estimasiHari": 3,
  "jumlahRevisi": 2,
  "aktif": true
}
```
- `PATCH /api/v1/kreator/layanan/:id` — Ubah sebagian/seluruh field paket milik sendiri.
- `DELETE /api/v1/kreator/layanan/:id` — Hapus paket milik sendiri.

### 4.2 Bursa Brief Terbuka (*Buyer Requests*)
`GET /api/v1/kreator/brief-terbuka`

Hanya menampilkan `PermintaanJasa` bertipe `"BRIEF"` dengan status `"MENINJAU"` dan `kreatorTerpilihId IS NULL`.

**Query Parameters (opsional):** `kategori`, `minAnggaran`, `maxHari`.

**Response `data`:** Array `PermintaanJasa` (beserta `umkm` + `kategori` + `lokasi`) ditambah:
- `sudahMenawar` (`boolean`)
- `statusPenawaran` (`"MENUNGGU" | "DITERIMA" | "DITOLAK"`)

### 4.3 Mengirim & Memantau Penawaran (*Proposals*)
- `POST /api/v1/kreator/penawaran`
```json
{
  "permintaanId": "pmj_abc123",
  "hargaTawaran": 175000,
  "estimasiHari": 3,
  "pesanProposal": "Siap survei & foto langsung di lokasi Tembalang minggu ini."
}
```
  - `409 BRIEF_CLOSED` jika brief bukan lagi `MENINJAU` atau sudah punya `kreatorTerpilihId`.
  - `409 DUPLICATE_OFFER` jika kreator sudah pernah mengirim penawaran ke brief tersebut.
- `GET /api/v1/kreator/penawaran` — Riwayat seluruh penawaran kreator beserta `permintaan.umkm`.

### 4.4 Menanggapi Pesanan / Penunjukan Brief
`PATCH /api/v1/kreator/permintaan/:id/tanggapan`

```json
{ "aksi": "TERIMA" }
```
- `aksi: "TERIMA"` → Mengubah status `PermintaanJasa` menjadi **`DIKERJAKAN`**. Pengiriman ulang mengembalikan `409 BRIEF_LOCKED`.
- `aksi: "TOLAK"` →
  - Jika `tipe == "PAKET_LANGSUNG"`: status berubah menjadi **`BATAL`** (tidak bocor ke bursa brief terbuka).
  - Jika `tipe == "BRIEF"`: `kreatorTerpilihId` dikosongkan (`null`), status kembali **`MENINJAU`**, penawaran kreator ini `DITOLAK`, dan penawaran kreator lain yang sebelumnya `DITOLAK` dibuka ulang ke `MENUNGGU`.
- `409 BRIEF_LOCKED` jika status sudah `DIKERJAKAN`, `SELESAI`, atau `BATAL`.

---

## 5. Endpoint Khusus UMKM (`Role: UMKM` + `TERVERIFIKASI`)

### 5.1 Daftar & Detail Permintaan Jasa UMKM
- `GET /api/v1/umkm/permintaan-jasa` — Semua `PermintaanJasa` milik UMKM beserta `layanan`, `kreatorTerpilih.lokasi`, `historiKerja`, `penawaran`, dan `jumlahPenawaran`.
- `GET /api/v1/umkm/permintaan-jasa/:id` — Detail 1 permintaan beserta `umkm.lokasi`, `layanan`, `kreatorTerpilih.lokasi`, `historiKerja`, `penawaran`.

### 5.2 Membuat Pesanan Paket Langsung atau Brief Terbuka
`POST /api/v1/umkm/permintaan-jasa`

- **Pesan Paket Langsung (`PAKET_LANGSUNG`):** kirim `{ "layananId": "lay_...", "deskripsi": "..." }` → `status: "DIPILIH"`, `kreatorTerpilihId` otomatis terisi dari pemilik paket.
- **Buat Brief Terbuka (`BRIEF`):** kirim `{ "kategoriJasa": "Foto Produk", "deskripsi": "...", "anggaranMaks": 300000, "tenggatHari": 5 }` → `status: "MENINJAU"`.

### 5.3 Penawaran Masuk, Penerimaan, & Pembatalan Brief
- `GET /api/v1/umkm/permintaan-jasa/:id/penawaran` — Daftar proposal kreator pada brief `:id`.
- `POST /api/v1/umkm/permintaan-jasa/:id/terima-penawaran` — Body `{ "penawaranId": "pnw_..." }`. Memilih kreator (`DIPILIH`), menandai penawaran `DITERIMA`, dan menolak penawaran lain (`DITOLAK`).
- `PATCH /api/v1/umkm/permintaan-jasa/:id/batal` — Membatalkan brief `MENINJAU` tanpa kreator terpilih (`BATAL` + semua penawaran `DITOLAK`). Mengembalikan `409 BRIEF_LOCKED` jika sudah diproses.

### 5.4 Pencatatan Penyelesaian & Rating
`PATCH /api/v1/umkm/permintaan-jasa`

```json
{
  "permintaanId": "pmj_abc123",
  "selesai": true,
  "rating": 5,
  "catatan": "Hasil sangat memuaskan dan tepat waktu."
}
```
Mengubah status ke `SELESAI` (atau `BATAL`), membuat record `HistoriKerja` (`409 ALREADY_RECORDED` bila sudah dicatat), dan menghitung ulang `Kreator.ratingHistori`.
