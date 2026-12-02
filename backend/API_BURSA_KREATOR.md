# Panduan API Bursa Kreator (Fiverr-Style Flow)

Dokumen ini menjelaskan arah perubahan dan kontrak endpoint backend (`/api/v1`) untuk menghadirkan pengalaman **bursa jasa kreator ala Fiverr** di **Pasar Lokal Pintar**, sambil tetap mematuhi aturan PRD:
- **Non-transaksional (BR-06):** Tidak ada pembayaran/checkout/escrow di sistem. Kesepakatan harga dan pengerjaan dilanjutkan via WhatsApp.
- **Berbasis Verifikasi (BR-08):** Hanya UMKM dan Kreator berstatus `TERVERIFIKASI` yang dapat mengakses fitur transaksi jasa/penawaran maupun tampil di direktori publik.

---

## 1. Arah Perubahan: Sebelum vs Sesudah

| Aspek | Sebelumnya | Sekarang (Fiverr-Style) |
| :--- | :--- | :--- |
| **Etalase Kreator** | Hanya 1 `hargaMulai` & `estimasiHari` di daftar publik | Mendukung **Paket Layanan (`LayananKreator` / Gigs)** dengan `deliverables`, `harga`, `estimasiHari`, dan `jumlahRevisi`, plus **filter & pencarian** (`q`, `maxHarga`, `maxHari`, `tersedia`, `sort`). |
| **Profil & Ulasan Kreator** | Tidak ada endpoint detail kreator | Ada `GET /api/v1/kreator/:id` berisi profil, portofolio, paket layanan aktif, statistik selesai, dan ulasan terverifikasi dari `HistoriKerja`. |
| **Alur Brief & Penawaran** | Satu arah: UMKM buat brief -> pilih via SAW | **Dua arah:** Kreator bisa melihat **Bursa Brief Terbuka** (`GET /kreator/brief-terbuka`) dan mengirim **Penawaran/Proposal (`PenawaranJasa`)**; UMKM dapat meninjau semua penawaran masuk dan menerima salah satunya. |
| **Tanggapan Kreator** | Kreator hanya pasif menunggu | Kreator bisa **menerima atau menolak** penunjukan brief (`PATCH /kreator/permintaan/:id/tanggapan`). Jika ditolak, brief otomatis kembali `MENINJAU` agar UMKM bisa memilih kreator lain. |

### Alur Kerja Dua Arah

```mermaid
flowchart LR
    K1["Kreator buat Paket Layanan\n(POST /kreator/layanan)"] --> P["Tampil di Direktori & Profil Publik\n(GET /kreator/list & /kreator/:id)"]
    U1["UMKM buat Brief\n(POST /umkm/permintaan-jasa)"] --> B["Masuk Bursa Brief Terbuka\n(GET /kreator/brief-terbuka)"]
    B --> K2["Kreator kirim Penawaran\n(POST /kreator/penawaran)"]
    K2 --> U2["UMKM tinjau & terima Penawaran\n(POST /umkm/permintaan-jasa/:id/terima-penawaran)"]
    U1 -->|"Alternatif: pilih langsung via SAW"| U2
    U2 --> K3["Kreator konfirmasi/tolak\n(PATCH /kreator/permintaan/:id/tanggapan)"]
    K3 -->|"Lanjut WhatsApp -> Selesai"| U3["UMKM catat hasil & rating\n(PATCH /umkm/permintaan-jasa)"]
```

---

## 2. Format Standar Respons & Autentikasi

- **Autentikasi:** Menggunakan cookie `HttpOnly` (otomatis dikirim browser/Next.js proxy) atau header `Authorization: Bearer <token>`.
- **Format Sukses:**
```json
{
  "success": true,
  "message": "Keterangan singkat",
  "data": { }
}
```
- **Format Error:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Pesan error"
  }
}
```

---

## 3. Daftar Endpoint Publik (Tanpa Login)

### 3.1 Pencarian & Filter Daftar Kreator
`GET /api/v1/kreator/list`

**Query Parameters (semua opsional):**
- `q` — kata kunci pencarian pada `namaStudio` atau `bio`
- `kategori` — slug kategori (contoh: `foto-produk`, `desain-logo-kemasan`, atau `semua`)
- `lokasi` — ID lokasi (atau `semua`)
- `maxHarga` — batas atas `hargaMulai` (integer, contoh: `250000`)
- `maxHari` — batas atas `estimasiHari` (integer, contoh: `5`)
- `tersedia` — `true` untuk hanya menampilkan kreator dengan `kapasitasTersedia = true`
- `sort` — `rating` (default) | `termurah` | `tercepat` | `terbaru`

**Response:** Array `Kreator` terverifikasi beserta `kategori`, `lokasi`, `portofolio`, dan `layanan` (hanya yang `aktif = true`).

---

### 3.2 Profil Lengkap Kreator + Ulasan Terverifikasi
`GET /api/v1/kreator/:id`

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
      "umkm": { "id": "...", "namaUsaha": "Kopi Senja", "slug": "kopi-senja", "lokasiId": "..." }
    }
  ]
}
```
> Error `404 NOT_FOUND` jika kreator tidak ditemukan atau belum `TERVERIFIKASI`.

---

### 3.3 Paket Layanan Publik Kreator
`GET /api/v1/kreator/:id/layanan`

Mengembalikan array `LayananKreator` yang `aktif = true` milik kreator `:id`, diurutkan dari `harga` termurah.

---

## 4. Endpoint Khusus Kreator (`Role: KREATOR` + `TERVERIFIKASI`)

### 4.1 Manajemen Paket Layanan (*Gigs*)
- `GET /api/v1/kreator/layanan` — Daftar semua paket layanan milik kreator yang login (aktif maupun nonaktif).
- `POST /api/v1/kreator/layanan` — Tambah paket layanan baru.

**Body `POST /api/v1/kreator/layanan`:**
```json
{
  "judul": "Paket Foto Menu Kopi",
  "deskripsi": "10 foto produk pencahayaan studio siap unggah IG & etalase",
  "deliverables": "10 foto HD, color grading, 2x revisi minor",
  "harga": 180000,
  "estimasiHari": 3,
  "jumlahRevisi": 2,
  "aktif": true
}
```
*(Field wajib: `judul`, `deskripsi`, `deliverables`, `harga > 0`, `estimasiHari > 0`)*

- `PATCH /api/v1/kreator/layanan/:id` — Ubah sebagian/seluruh field di atas pada paket milik sendiri.
- `DELETE /api/v1/kreator/layanan/:id` — Hapus paket layanan milik sendiri.

---

### 4.2 Bursa Brief Terbuka (*Buyer Requests*)
`GET /api/v1/kreator/brief-terbuka`

Menampilkan daftar `PermintaanJasa` yang masih berstatus `MENINJAU` dan belum memiliki `kreatorTerpilihId`.

**Query Parameters (opsional):**
- `kategori` — filter `kategoriJasa`
- `minAnggaran` — filter `anggaranMaks >= minAnggaran`
- `maxHari` — filter `tenggatHari <= maxHari`

**Response `data`:** Array `PermintaanJasa` (beserta info publik `umkm` seperti `namaUsaha`, `slug`, `lokasi`, `kategori`) ditambah 2 field bantu:
- `sudahMenawar` (`boolean`)
- `statusPenawaran` (`"MENUNGGU" | "DITERIMA" | "DITOLAK"`, jika sudah pernah menawar)

---

### 4.3 Mengirim & Memantau Penawaran (*Proposals*)
- `POST /api/v1/kreator/penawaran` — Kirim proposal ke brief terbuka.

**Body:**
```json
{
  "permintaanId": "pmj_abc123",
  "hargaTawaran": 175000,
  "estimasiHari": 3,
  "pesanProposal": "Siap survei & foto langsung di lokasi Tembalang minggu ini."
}
```
**Validasi & Status:**
- `409 BRIEF_CLOSED` jika brief bukan lagi `MENINJAU` atau sudah punya `kreatorTerpilihId`.
- `409 DUPLICATE_OFFER` jika kreator ini sudah pernah mengirim penawaran ke brief tersebut.

- `GET /api/v1/kreator/penawaran` — Riwayat seluruh penawaran yang dikirim kreator beserta detail singkat brief & UMKM.

---

### 4.4 Menanggapi Penunjukan Brief
`PATCH /api/v1/kreator/permintaan/:id/tanggapan`

Digunakan kreator ketika dirinya ditunjuk (`kreatorTerpilihId == kreator.id`) pada sebuah brief.

**Body:**
```json
{
  "aksi": "TERIMA"
}
```
- `aksi: "TERIMA"` — Konfirmasi menerima pekerjaan (status tetap `DIPILIH`, lanjut koordinasi via WhatsApp).
- `aksi: "TOLAK"` — Menolak penunjukan; `kreatorTerpilihId` dikosongkan (`null`) dan status brief kembali ke `MENINJAU` agar UMKM dapat memilih kreator lain.
- `409 BRIEF_LOCKED` jika status brief sudah `SELESAI` atau `BATAL`.

---

## 5. Endpoint Khusus UMKM (`Role: UMKM` + `TERVERIFIKASI`)

### 5.1 Daftar Brief UMKM
`GET /api/v1/umkm/permintaan-jasa`

Mengembalikan seluruh `PermintaanJasa` milik UMKM yang login (diurutkan terbaru), lengkap dengan `kreatorTerpilih`, `historiKerja`, dan `jumlahPenawaran` masuk.

---

### 5.2 Melihat Penawaran Masuk untuk Suatu Brief
`GET /api/v1/umkm/permintaan-jasa/:id/penawaran`

Mengembalikan daftar `PenawaranJasa` yang masuk ke brief `:id` milik UMKM, lengkap dengan data `kreator`, `kategori`, `lokasi`, dan `portofolio`.

---

### 5.3 Menerima Penawaran Kreator
`POST /api/v1/umkm/permintaan-jasa/:id/terima-penawaran`

**Body:**
```json
{
  "penawaranId": "pnw_xyz789"
}
```
**Efek Transaksi Database:**
1. `PermintaanJasa.kreatorTerpilihId` diisi ID kreator pengirim penawaran, dan `status` berubah menjadi `DIPILIH`.
2. `PenawaranJasa` yang dipilih berubah status menjadi `DITERIMA`.
3. Seluruh `PenawaranJasa` lain pada brief yang sama otomatis berubah menjadi `DITOLAK`.
4. Mengembalikan `409 BRIEF_LOCKED` jika brief sudah tidak berstatus `MENINJAU`.
