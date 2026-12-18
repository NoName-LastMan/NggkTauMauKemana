# Referensi REST API — Pasar Lokal Pintar (`/api/v1`)

Dokumen acuan tunggal seluruh endpoint backend **Go Fiber** (`backend/routes/routes.go`).

- **Base URL lokal:** `http://localhost:8080/api/v1` (diakses dari frontend Next.js melalui reverse proxy `/api/v1/*`)
- **Health check:** `GET http://localhost:8080/health`
- **Prinsip domain:** Non-transaksional (0% komisi, tanpa checkout/escrow, koordinasi lanjut via WhatsApp) dan berbasis verifikasi (`TERVERIFIKASI` untuk akses ruang kerja UMKM/Kreator serta tampil di direktori publik).

---

## 1. Konvensi Autentikasi, Respons, & Rate Limit

- **Autentikasi:** Cookie `HttpOnly` bernama `plp_token` (`SameSite=Lax`, `Secure` adaptif HTTPS, masa berlaku 7 hari) atau header `Authorization: Bearer <jwt>`.
- **Format Sukses:**
  ```json
  {
    "success": true,
    "message": "Keterangan singkat",
    "data": {}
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
- **Rate Limit (per IP):**
  - `POST /auth/login`: 20 req/menit
  - `POST /auth/register`: 10 req/menit
  - `POST /etalase/:slug/kunjungan`: 60 req/menit
  - `POST /upload`: 20 req/menit

---

## 2. Autentikasi (`/auth`)

| Method | Path | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Publik (20/mnt) | Masuk akun & set cookie `plp_token`. |
| `POST` | `/auth/register` | Publik (10/mnt) | Daftar akun baru (`UMKM` atau `KREATOR`), status awal `MENUNGGU`. |
| `POST` | `/auth/logout` | Publik | Hapus cookie `plp_token`. |
| `GET` | `/auth/me` | Login | Profil pengguna aktif beserta relasi `umkm`, `kreator`, atau `admin` (*Error:* `404 NOT_FOUND`, `500 DB_ERROR`). |
| `POST` | `/auth/ajukan-ulang` | Login (`UMKM`, `KREATOR`) | Perbaiki & ajukan ulang verifikasi untuk akun berstatus `DITOLAK`. |

**Body `POST /auth/login`:**
```json
{ "email": "andi@kopisenja.id", "password": "LokalPintar2026!" }
```
*Error umum:* `400 VALIDATION_ERROR`, `401 AUTH_FAILED`, `500 DB_ERROR`.

**Body `POST /auth/register`:**
```json
{
  "nama": "Budi Santoso",
  "email": "budi@contoh.id",
  "password": "Minimal8Karakter!",
  "peran": "UMKM",
  "namaUsahaAtauStudio": "Warung Bakmi Budi",
  "kategori": "kat_kuliner",
  "area": "lok_tembalang",
  "kontak": "6281234567890"
}
```
*Error umum:* `400 VALIDATION_ERROR`, `409 EMAIL_EXISTS`, `500 DB_ERROR`.

**Body `POST /auth/ajukan-ulang`:** `{ "namaUsahaAtauStudio"?, "deskripsi"?, "kontak"? }` (*Error:* `400 INVALID_STATE` jika status bukan `DITOLAK`).

---

## 3. Master Data, Dampak, & Etalase Publik

| Method | Path | Akses | Query / Body | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/master/kategori` | Publik | `?untuk=UMKM\|KREATOR` | Daftar kategori terurut alfabetis. |
| `GET` | `/master/lokasi` | Publik | — | Daftar kecamatan/lokasi terurut alfabetis. |
| `GET` | `/dampak` | Publik | — | Statistik agregat SDG 8 (`totalUmkmVerified`, `totalKreatorVerified`, `totalBriefs`, `totalDecisions`, `visitChannels`, `collaborationStats`, `supplierOutcomes`, `sawWeightProfile`, `umkms`, `kreators`). |
| `GET` | `/etalase` | Publik | `?q=&kategori=<slug>&lokasi=<id>` | Daftar UMKM `TERVERIFIKASI` beserta produk `tersedia=true`. |
| `GET` | `/etalase/:slug` | Publik | — | Detail etalase UMKM `TERVERIFIKASI` beserta produk aktif. |
| `POST` | `/etalase/:slug/kunjungan` | Publik (60/mnt) | `{ "sumber": "tautan"\|"qr"\|"direktori" }` | Catat kunjungan & tambah `jumlahKunjungan`. |

---

## 4. Direktori Kreator Publik & Upload Media

| Method | Path | Akses | Query / Body | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/kreator/list` | Publik | `?q=&kategori=<slug>&lokasi=<id>&maxHarga=&maxHari=&tersedia=true&sort=rating\|termurah\|tercepat\|terbaru` | Daftar kreator `TERVERIFIKASI` beserta portofolio & layanan aktif. |
| `GET` | `/kreator/:id` | Publik | — | Profil lengkap kreator, `totalSelesai`, `totalUlasan`, dan daftar `ulasan` dari `HistoriKerja`. |
| `GET` | `/kreator/:id/layanan` | Publik | — | Paket layanan (`aktif=true`) milik kreator `:id`, urut harga termurah. |
| `POST` | `/upload` | `UMKM`/`KREATOR` + `TERVERIFIKASI` (20/mnt) | `multipart/form-data` field `file` | Validasi magic bytes JPEG/PNG/WebP asli, maks **2 MB**. Return `{ "url": "/uploads/upl_...", "size": 12345 }`. |

*Error upload:* `400 MISSING_FILE`, `400 FILE_TOO_LARGE`, `400 INVALID_FILE_TYPE`.

---

## 5. Area UMKM (`/umkm/*` — Wajib `Role: UMKM` + `TERVERIFIKASI`)

### 5.1 Dashboard & Profil Etalase
| Method | Path | Body / Keterangan |
| :--- | :--- | :--- |
| `GET` | `/umkm/dashboard` | Ringkasan profil UMKM, `productCount`, `supplierCount`, `decisionCount`, `visitChannels`, 10 `activeBriefs`, dan 5 `recentLogs`. |
| `PATCH` | `/umkm/etalase` | Ubah sebagian/seluruh profil: `namaUsaha`, `deskripsi`, `alamatLengkap`, `jamBuka`, `kontak`, `fotoSampul` (`/images/...` atau `/uploads/...`), `temaEtalase` (`cobalt`, `midnight`, `kuliner`, `minimalis`, `brutalist`, `brutalist-noir`, `brutalist-lime`, `sky`, `nusantara`, `matcha-atelier`), `kategoriId`, `lokasiId`. |

### 5.2 Produk Etalase
| Method | Path | Body / Keterangan |
| :--- | :--- | :--- |
| `GET` | `/umkm/produk` | Daftar seluruh produk milik UMKM (aktif maupun nonaktif). |
| `POST` | `/umkm/produk` | `{ "nama", "harga" (>0), "deskripsi"?, "foto"? }`. |
| `PATCH` | `/umkm/produk/:id` | Ubah sebagian field: `nama` (min 2 char), `harga` (>0), `deskripsi`, `foto`, `tersedia` (`boolean`). |
| `DELETE` | `/umkm/produk/:id` *(atau `?id=`)* | Hapus produk milik UMKM. |

### 5.3 Pemasok (*Supplier*)
| Method | Path | Body / Keterangan |
| :--- | :--- | :--- |
| `GET` | `/umkm/supplier` | Daftar pemasok milik UMKM. |
| `POST` | `/umkm/supplier` | `{ "nama", "bahanUtama", "hargaPerUnit" (>0), "kualitasSkor" (1..5), "waktuKirimHari" (>=1), "tersedia"?, "kontak"? }`. |
| `PATCH` | `/umkm/supplier/:id` *(atau `PATCH /umkm/supplier` dengan `id` di body)* | Ubah sebagian field pemasok di atas. |
| `DELETE` | `/umkm/supplier/:id` *(atau `?id=`)* | Hapus pemasok milik UMKM. |

### 5.4 Estimasi Stok Harian
| Method | Path | Body / Keterangan |
| :--- | :--- | :--- |
| `GET` | `/umkm/stok` | Riwayat simulasi stok harian UMKM (terbaru dulu). |
| `POST` | `/umkm/stok` | `{ "namaProduk", "rerataPenjualan" (>=0), "faktorPenyesuaian" (>0), "stokSaatIni" (>=0), "perkiraanPermintaan" (>=0), "opsiDipilih" }`. |

### 5.5 Permintaan Jasa & Bursa Penawaran Kreator
| Method | Path | Body / Keterangan |
| :--- | :--- | :--- |
| `GET` | `/umkm/permintaan-jasa` | Daftar seluruh brief milik UMKM beserta `kreatorTerpilih`, `historiKerja`, dan `jumlahPenawaran`. |
| `POST` | `/umkm/permintaan-jasa` | `{ "kategoriJasa", "deskripsi", "anggaranMaks" (>0), "tenggatHari" (>0) }` → status awal `MENINJAU`. |
| `GET` | `/umkm/permintaan-jasa/:id` | Detail brief beserta `umkm`, `kreatorTerpilih`, `historiKerja`. |
| `GET` | `/umkm/permintaan-jasa/:id/penawaran` | Daftar `PenawaranJasa` yang masuk ke brief `:id` beserta profil & portofolio kreator. |
| `POST` | `/umkm/permintaan-jasa/:id/terima-penawaran` | `{ "penawaranId": "pnw_..." }` → set brief ke `DIPILIH`, terima penawaran terpilih, tolak penawaran lain secara atomik (`409 BRIEF_LOCKED` jika bukan `MENINJAU`). |
| `PATCH` | `/umkm/permintaan-jasa` | Catat hasil kerja selesai/batal: `{ "permintaanId", "selesai" (bool), "rating" (1..5 jika selesai), "catatan" }`. Otomatis hitung ulang `ratingHistori` kreator (`409 ALREADY_RECORDED` jika sudah pernah dicatat). |

### 5.6 Komitmen Keputusan SAW & Buku Riwayat
| Method | Path | Body / Keterangan |
| :--- | :--- | :--- |
| `POST` | `/umkm/saw/commit` *(alias: `POST /saw/commit`)* | Simpan keputusan SAW (`MasalahKeputusan`, `HasilKeputusan`, `LogKeputusan`). Jika `jenis="KREATOR"` & `referensiId` diisi, otomatis menetapkan `kreatorTerpilihId` pada brief (`409 BRIEF_FINAL` jika brief sudah final). Jika `alternatifTerpilihId != peringkatTeratasId`, `alasan` wajib minimal 10 karakter. |
| `GET` | `/umkm/riwayat` | Daftar `LogKeputusan` milik pengguna beserta `masalah.hasil` dan `historiKerja`. |
| `PATCH` | `/umkm/riwayat/:id/evaluasi` | Evaluasi pasca-keputusan **khusus `SUPPLIER`**: `{ "statusHasil": "SESUAI_HARAPAN"\|"TERLAMBAT"\|"KUALITAS_KURANG"\|"BATAL", "ratingHasil": 1..5, "catatanEvaluasi"? }`. |

---

## 6. Area Kreator (`/kreator/*` — Wajib `Role: KREATOR` + `TERVERIFIKASI`)

### 6.1 Dashboard, Profil, & Portofolio
| Method | Path | Body / Keterangan |
| :--- | :--- | :--- |
| `GET` | `/kreator/dashboard` | Profil kreator, `activeBriefs`, `history`, dan `opportunityRadar` (permintaan jasa aktif per kecamatan & kategori). |
| `PUT` / `PATCH` | `/kreator/profil` | Ubah profil: `namaStudio`, `bio`, `kategoriId`, `lokasiId`, `hargaMulai` (>0), `estimasiHari` (>0), `kapasitasTersedia` (`boolean`), `kontak`. |
| `POST` | `/kreator/portofolio` *(alias: `POST /kreator/profil`)* | `{ "judul", "ringkasan"?, "gambar"?, "tahun"? }`. |
| `DELETE` | `/kreator/portofolio/:id` | Hapus karya portofolio milik sendiri. |

### 6.2 Paket Layanan (*Gigs*), Bursa Brief, Penawaran, & Tanggapan
| Method | Path | Body / Keterangan |
| :--- | :--- | :--- |
| `GET` | `/kreator/layanan` | Daftar semua paket layanan milik kreator (aktif & nonaktif). |
| `POST` | `/kreator/layanan` | `{ "judul", "deskripsi", "deliverables", "harga" (>0), "estimasiHari" (>0), "jumlahRevisi"?, "aktif"? }`. |
| `PATCH` | `/kreator/layanan/:id` | Ubah sebagian/seluruh field paket layanan milik sendiri. |
| `DELETE` | `/kreator/layanan/:id` | Hapus paket layanan milik sendiri. |
| `GET` | `/kreator/brief-terbuka` | Query opsional: `?kategori=&minAnggaran=&maxHari=`. Menampilkan brief `MENINJAU` tanpa kreator terpilih + field bantu `sudahMenawar` dan `statusPenawaran`. |
| `GET` | `/kreator/penawaran` | Riwayat seluruh penawaran yang dikirim kreator. |
| `POST` | `/kreator/penawaran` | `{ "permintaanId", "hargaTawaran" (>0), "estimasiHari" (>0), "pesanProposal" }` (*Error:* `409 BRIEF_CLOSED`, `409 DUPLICATE_OFFER`). |
| `PATCH` | `/kreator/permintaan/:id/tanggapan` | `{ "aksi": "TERIMA" \| "TOLAK" }`. Jika `TOLAK`, `kreatorTerpilihId` dikosongkan dan brief kembali `MENINJAU` (*Error:* `409 BRIEF_LOCKED` jika sudah `SELESAI`/`BATAL`). |

---

## 7. Area Admin (`/admin/*` — Wajib `Role: ADMIN`)

| Method | Path | Body / Query | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/dashboard` | — | Seluruh daftar `umkms` (+`produkCount`), `kreators`, `produk`, `kategoris` (+`terpakaiCount`), `lokasis` (+`terpakaiCount`). |
| `PATCH` | `/admin/verifikasi` | `{ "target": "UMKM"\|"KREATOR"\|"PRODUK", "id", "status"?, "catatanAdmin"?, "aksi"?, "tersedia"? }` | Verifikasi `UMKM`/`KREATOR` (`MENUNGGU`/`TERVERIFIKASI`/`DITOLAK`; penolakan wajib `catatanAdmin` min 6 karakter) atau moderasi `PRODUK` (`aksi: "TOGGLE"` / `"HAPUS"`). |
| `POST` | `/admin/master` | `{ "type": "KATEGORI"\|"LOKASI", "nama", "slug"?, "untuk"?, "kota"? }` | Tambah kategori (`untuk: "UMKM"\|"KREATOR"`) atau lokasi baru (`409 CONFLICT` jika duplikat). |
| `DELETE` | `/admin/master` | `?type=KATEGORI\|LOKASI&id=<id>` | Hapus master data jika tidak dipakai mitra (`400 HAS_RELATION` jika masih terpakai). |
