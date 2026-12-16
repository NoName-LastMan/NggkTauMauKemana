# Customer-First Flow & Dedicated UMKM Landing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menata ulang alur frontend Pasar Lokal Pintar menjadi dua jalur yang tegas — Beranda (`/`) 100% pelanggan-first ("seperti Shopee, tapi bukan Shopee": 0% komisi, langsung WhatsApp) dan Landing Page khusus pelaku usaha (`/untuk-umkm`) yang menampung cerita UMKM, Kreator Lokal, Studio Tema, serta Playground SAW.

**Architecture:** Tanpa mengubah satu baris pun di `backend/` maupun `prisma/`. Beranda `/` diringkas menjadi 4 bagian pelanggan (Hero kompak + 6 kategori produk, Produk UMKM Sekitar berfilter kategori & kecamatan, Toko UMKM Sekitar, dan strip penutup 3 langkah belanja + kartu jembatan ke `/untuk-umkm`). Seluruh komponen ekosistem B2B yang sudah ada (`HomepageTransformationProof`, `StorefrontThemeShowcase`, `StickyPillarDiptych`, `LandingSawPlayground`, `HowItWorksAndFaq`) dipindahkan ke rute baru `/untuk-umkm` dengan Hero khusus UMKM & Kreator. Navigasi publik (`PublicNavbar`, `MobileBottomNav`, `FooterMast`, `CommandPalette`) diselaraskan agar tidak lagi mencampur menu Kreator/SAW di jalur pelanggan.

**Tech Stack:** Next.js 16.4 (App Router), React 19.3, TypeScript 5, Tailwind CSS v4, Motion (`motion/react`), Phosphor Icons, Vitest 5.1.

**Spec:** [2026-12-16-customer-first-flow-design.md](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana-30fc7fa/docs/superpowers/specs/2026-12-16-customer-first-flow-design.md)

## Global Constraints

- **Backend & Database (`backend/`, `prisma/`):** Dilarang diubah (0 perubahan API, 0 perubahan skema/seeder).
- **Rute eksisting tetap aktif:** `/etalase`, `/etalase/[slug]`, `/kreator-lokal`, `/dampak`, `/masuk`, `/daftar`, `/umkm/*`, `/kreator`, `/admin` tidak boleh putus atau dihapus.
- **Sistem desain (`DESIGN.md`):** Tetap menggunakan token CSS dari `src/styles/tokens.css`, animasi GPU-only via `motion/react`, menghormati `prefers-reduced-motion`, tanpa `transition: all`.
- **Verifikasi wajib lulus:** `npm --prefix frontend test`, `npm --prefix frontend run lint`, dan `npm --prefix frontend run build`.

## Review Focus

- **Filter kecamatan + kategori menghasilkan 0 produk:** Saat pembeli memilih kombinasi kecamatan dan kategori yang belum ada produknya di `WeeklyFeaturedProducts`, jangan tampilkan grid kosong tanpa penjelasan — tampilkan pesan kosong ramah dengan tombol 1-klik "Reset Filter" agar pembeli bisa kembali melihat semua produk.
- **Data `lokasi.nama` kosong atau tidak seragam:** Jika ada UMKM tanpa `lokasi?.nama`, fallback ke `"Kota Semarang"` tanpa menduplikasi chip kecamatan di filter dan tetap muncul saat `Semua Area` aktif.
- **Tautan jangkar lama (`/#simulasi-saw`, `/#cara-kerja`):** Semua tautan internal di navbar, footer, dan command palette harus diarahkan ke `/untuk-umkm#simulasi-saw` dan `/untuk-umkm#cara-kerja` agar tidak mendarat di halaman `/` yang sudah tidak memuat section tersebut.
- **Mobile bottom dock & aksesibilitas:** Pastikan 5 tab di `MobileBottomNav` tetap proporsional (`grid-cols-5`), status `active` menyala benar saat berada di `/untuk-umkm`, dan tidak menutupi banner jembatan UMKM di bawah beranda.
- **Pengguna yang sudah login (`currentUser` ada):** Di `PublicNavbar` dan Hero `/untuk-umkm`, tombol utama tetap mengarah ke dashboard sesuai peran (`/umkm`, `/kreator`, `/admin`) tanpa memaksa login ulang.

---

## Peta Alur Pengguna (End-to-End Flow)

```mermaid
flowchart TD
    START["Pengunjung membuka Website (/)"] --> BUYER["JALUR 1: PELANGGAN FIRST (/)"]

    subgraph LANE1["Jalur 1 — Pengalaman Pembeli (Seperti Shopee, Bukan Shopee)"]
      BUYER --> H1["1. Banner Kompak: Belanja Produk UMKM Sekitar (0% Komisi · Langsung WA)"]
      H1 --> H2["2. Pita 6 Kategori Produk (Kuliner, Kopi, Kue/Roti, Jamu, Batik, Kriya)"]
      H2 --> H3["3. Produk UMKM Sekitar + Filter Kategori & Kecamatan"]
      H3 --> H4["4. Toko UMKM Pilihan Sekitar → /etalase/[slug] atau /etalase (Peta Klaster)"]
      H3 -->|"+ Catat"| WA["Keranjang Catatan WA → Kirim Pesanan Langsung ke WA Pemilik"]
      H4 --> BRIDGE["5. Strip Penutup: 3 Langkah Belanja + Kartu Ajakan Rapi ke /untuk-umkm"]
    end

    BRIDGE -->|"Klik 'Pelajari Ruang UMKM'"| UMKM_LP["JALUR 2: LANDING PAGE UMKM (/untuk-umkm)"]
    NAV["Navbar 'Untuk UMKM' / Mobile Dock 'Untuk UMKM'"] --> UMKM_LP

    subgraph LANE2["Jalur 2 — Pelaku Usaha, Kreator Lokal & Juri Lomba"]
      UMKM_LP --> U1["1. Hero Khusus UMKM (0% Komisi, Toko Tanpa Coding, Poster QR)"]
      U1 --> U2["2. Bukti Naik Kelas bareng Kreator Lokal (Before/After + link /kreator-lokal)"]
      U2 --> U3["3. Studio Tema Toko Tanpa Coding (Live Preview)"]
      U3 --> U4["4. Tiga Pilar Ekosistem (Pasar, Kreator, Operasional)"]
      U4 --> U5["5. Playground SAW Interaktif (#simulasi-saw)"]
      U5 --> U6["6. Cara Kerja 4 Peran & FAQ (#cara-kerja)"]
      U6 --> ACT["Aksi: Daftar (/daftar) · Masuk / Demo Juri (/masuk) · Galeri Kreator (/kreator-lokal)"]
    end
```

---

## File Structure & Responsibility Map

| File | Aksi | Tanggung Jawab |
| :--- | :--- | :--- |
| `frontend/src/lib/featured-products.ts` | **Create** | Pure helper untuk mengumpulkan produk unggulan beranda, mengekstrak daftar kecamatan unik, dan menyaring produk berdasarkan kategori + kecamatan (mudah diuji unit test). |
| `frontend/src/lib/featured-products.test.ts` | **Create** | Unit test Vitest untuk normalisasi lokasi fallback, deduplikasi kecamatan, filter kombinasi kategori+kecamatan, dan hasil kosong. |
| `frontend/src/components/landing/WeeklyFeaturedProducts.tsx` | **Modify** | Menggunakan `featured-products.ts`, menambah pemilih filter **Kecamatan** berdampingan dengan filter kategori, serta empty-state dengan tombol "Reset Filter". |
| `frontend/src/components/landing/LandingHeroMotion.tsx` | **Modify** | Merampingkan hero menjadi fokus 100% pelanggan: hapus kategori Kreator (*Foto Produk*, *Desain Kemasan*) dari `QUICK_CATEGORIES` (sisakan 6 kategori produk), hapus CTA SAW dari hero, tampilkan 3 indikator pembeda (*0% Komisi · Langsung WA · UMKM Terkurasi*). |
| `frontend/src/components/landing/CustomerHowAndUmkmBridge.tsx` | **Create** | Bagian penutup beranda `/` yang ringan: kiri = 3 langkah belanja 0% komisi (*Cari → Catat → Kirim WA*), kanan = kartu ajakan rapi dan jelas terbaca menuju `/untuk-umkm`. |
| `frontend/src/components/landing/UmkmLandingHero.tsx` | **Create** | Hero khusus untuk halaman `/untuk-umkm` (menampilkan metrik ekosistem `umkmCount`, `kreatorCount`, `keputusanCount`, CTA *Buka Toko Gratis* `/daftar`, *Coba Akun Demo* `/masuk`, dan *Jelajahi Kreator Lokal* `/kreator-lokal`). |
| `frontend/src/app/untuk-umkm/page.tsx` | **Create** | Halaman khusus pelaku usaha (`/untuk-umkm`) dengan metadata SEO, `PublicNavbar`, `UmkmLandingHero`, `HomepageTransformationProof`, `StorefrontThemeShowcase`, `StickyPillarDiptych`, `LandingSawPlayground`, `HowItWorksAndFaq`, dan `FooterMast`. |
| `frontend/src/app/page.tsx` | **Modify** | Menjadikan beranda `/` hanya merender 4 blok pelanggan: `LandingHeroMotion`, `WeeklyFeaturedProducts`, `FeaturedStorefronts`, dan `CustomerHowAndUmkmBridge`. |
| `frontend/src/components/layout/PublicNavbar.tsx` | **Modify** | Menyederhanakan `NAV_LINKS` menjadi `Katalog` (`/etalase`), `Untuk UMKM` (`/untuk-umkm`), `Dampak` (`/dampak`). |
| `frontend/src/components/layout/MobileBottomNav.tsx` | **Modify** | Mengganti tab `Kreator` menjadi `Untuk UMKM` (`/untuk-umkm`) dengan status aktif yang tepat. |
| `frontend/src/components/layout/FooterMast.tsx` | **Modify** | Memperbarui link `/#simulasi-saw` → `/untuk-umkm#simulasi-saw`, menambah tautan `/untuk-umkm`, dan menempatkan `/kreator-lokal` di grup mitra/UMKM. |
| `frontend/src/components/ui/CommandPalette.tsx` | **Modify** | Memperbarui label Beranda (`/`) menjadi fokus pelanggan dan menambahkan item rute `/untuk-umkm` serta `/untuk-umkm#simulasi-saw`. |
| `frontend/src/app/sitemap.ts` | **Modify** | Menambahkan `/untuk-umkm` ke daftar `staticRoutes`. |

---

### Task 1: Ekstraksi & Unit Test Logika Filter Produk Beranda (Kategori + Kecamatan)

**Files:**
- Create: `frontend/src/lib/featured-products.ts`
- Create: `frontend/src/lib/featured-products.test.ts`

**Interfaces:**
- Consumes: `ApiUmkm` from `@/lib/api-client`
- Produces:
  - `export type WeeklyGroup = "semua" | "kuliner" | "minuman" | "kriya"`
  - `export interface FeaturedProductPick`
  - `export function collectWeeklyProducts(umkms: ApiUmkm[]): FeaturedProductPick[]`
  - `export function extractProductDistricts(picks: FeaturedProductPick[]): string[]`
  - `export function filterWeeklyProducts(picks: FeaturedProductPick[], group: WeeklyGroup, district: string, limit?: number): FeaturedProductPick[]`

- [ ] **Step 1: Write the failing test in `frontend/src/lib/featured-products.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import type { ApiUmkm } from "@/lib/api-client";
import {
  collectWeeklyProducts,
  extractProductDistricts,
  filterWeeklyProducts,
} from "./featured-products";

function makeUmkm(overrides: Partial<ApiUmkm> & { id: string; slug: string }): ApiUmkm {
  return {
    id: overrides.id,
    slug: overrides.slug,
    namaUsaha: overrides.namaUsaha ?? "Toko Contoh",
    deskripsi: "Deskripsi contoh",
    alamat: "Semarang",
    kontak: "6281234567890",
    jamOperasional: "08:00 - 20:00",
    fotoSampul: "/images/hero-umkm-kopi.jpg",
    temaEtalase: "cobalt",
    statusVerifikasi: "TERVERIFIKASI",
    kategori: overrides.kategori ?? { id: "k1", nama: "Kuliner", slug: "kuliner" },
    lokasi: overrides.lokasi ?? { id: "l1", nama: "Tembalang" },
    produk: overrides.produk ?? [
      { id: `${overrides.id}-p1`, nama: "Produk 1", harga: 20000, foto: "/images/hero-umkm-kopi.jpg", tersedia: true },
    ],
  } as ApiUmkm;
}

describe("featured-products", () => {
  it("falls back to Kota Semarang when lokasi is missing and deduplicates districts", () => {
    const items = [
      makeUmkm({ id: "1", slug: "a", lokasi: undefined as unknown as ApiUmkm["lokasi"] }),
      makeUmkm({ id: "2", slug: "b", lokasi: { id: "l2", nama: "Tembalang" } }),
      makeUmkm({ id: "3", slug: "c", lokasi: { id: "l3", nama: "Tembalang" } }),
    ];
    const picks = collectWeeklyProducts(items);
    expect(picks[0].lokasiNama).toBe("Kota Semarang");
    expect(extractProductDistricts(picks)).toEqual(["Kota Semarang", "Tembalang"]);
  });

  it("filters by both category group and district, and returns empty array when no match", () => {
    const items = [
      makeUmkm({ id: "1", slug: "kopi-roti-senja", kategori: { id: "k2", nama: "Kopi", slug: "minuman-kopi" }, lokasi: { id: "l1", nama: "Tembalang" } }),
      makeUmkm({ id: "2", slug: "lumpia-bu-tini", kategori: { id: "k1", nama: "Kuliner", slug: "kuliner" }, lokasi: { id: "l2", nama: "Semarang Tengah" } }),
    ];
    const picks = collectWeeklyProducts(items);
    expect(filterWeeklyProducts(picks, "minuman", "Tembalang")).toHaveLength(1);
    expect(filterWeeklyProducts(picks, "minuman", "Semarang Tengah")).toHaveLength(0);
    expect(filterWeeklyProducts(picks, "semua", "")).toHaveLength(2);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm --prefix frontend test -- src/lib/featured-products.test.ts`
Expected: FAIL because `./featured-products` does not exist.

- [ ] **Step 3: Implement `frontend/src/lib/featured-products.ts`**

Pindahkan `PRIORITY_SLUGS`, `WeeklyGroup`, `FeaturedProductPick`, `classifyGroup`, dan `collectWeeklyProducts` dari `WeeklyFeaturedProducts.tsx` ke `frontend/src/lib/featured-products.ts`. Tambahkan:
- `extractProductDistricts(picks: FeaturedProductPick[]): string[]` yang mengembalikan daftar `lokasiNama` unik terurut alfabetis (`localeCompare("id")`).
- `filterWeeklyProducts(picks: FeaturedProductPick[], group: WeeklyGroup, district: string, limit = 8): FeaturedProductPick[]` yang menyaring `group` (`"semua"` cocok semua) dan `district` (`""` cocok semua), lalu mengembalikan maksimal `limit` item.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm --prefix frontend test -- src/lib/featured-products.test.ts`
Expected: PASS (2/2 tests).

- [ ] **Step 5: Commit**

```bash
git add frontend/src/lib/featured-products.ts frontend/src/lib/featured-products.test.ts
git commit -m "feat(frontend): extract featured products district and category filter helpers"
```

---

### Task 2: Tambah Filter Kecamatan & Empty State pada `WeeklyFeaturedProducts`

**Files:**
- Modify: `frontend/src/components/landing/WeeklyFeaturedProducts.tsx`

**Interfaces:**
- Consumes: `WeeklyGroup`, `collectWeeklyProducts`, `extractProductDistricts`, `filterWeeklyProducts` from `@/lib/featured-products`
- Produces: `export function WeeklyFeaturedProducts({ items }: { items: ApiUmkm[] })` (props tetap sama, kompatibel mundur)

- [ ] **Step 1: Sambungkan `WeeklyFeaturedProducts.tsx` ke helper `featured-products.ts`**

Hapus duplikasi `PRIORITY_SLUGS`, `classifyGroup`, dan `collectWeeklyProducts` lokal di `WeeklyFeaturedProducts.tsx`; impor dari `@/lib/featured-products`.

- [ ] **Step 2: Tambahkan state `activeDistrict` (`""` = `"Semua Area"`) dan kontrol pemilih Kecamatan**

Letakkan dropdown/select atau chip kecamatan ringkas (dengan ikon `MapPin`) di sebelah grup filter kategori (`GROUP_TABS`), menggunakan daftar dari `extractProductDistricts(allPicks)`. Gunakan `filterWeeklyProducts(allPicks, activeGroup, activeDistrict, 8)` untuk `visiblePicks`.

- [ ] **Step 3: Tambahkan empty-state ramah saat `visiblePicks.length === 0`**

Jika kombinasi kategori + kecamatan tidak menghasilkan produk, tampilkan kotak informasi ringan (*"Belum ada produk di kategori dan area ini."*) dengan tombol `"Reset Filter"` yang mengembalikan `activeGroup` ke `"semua"` dan `activeDistrict` ke `""`.

- [ ] **Step 4: Verifikasi lint & test**

Run: `npm --prefix frontend run lint && npm --prefix frontend test`
Expected: PASS tanpa error.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/landing/WeeklyFeaturedProducts.tsx
git commit -m "feat(frontend): add district filter and reset empty state to homepage products"
```

---

### Task 3: Fokuskan Hero Beranda untuk Pelanggan & Buat Komponen Jembatan ke `/untuk-umkm`

**Files:**
- Modify: `frontend/src/components/landing/LandingHeroMotion.tsx`
- Create: `frontend/src/components/landing/CustomerHowAndUmkmBridge.tsx`

**Interfaces:**
- Consumes: `HeroMetrics` (`{ umkmCount: number; kreatorCount: number; keputusanCount: number }`)
- Produces:
  - `export function LandingHeroMotion({ metrics }: { metrics: HeroMetrics })` (signature tetap sama agar tidak memecah pemanggil)
  - `export function CustomerHowAndUmkmBridge()`

- [ ] **Step 1: Rapikan `LandingHeroMotion.tsx` menjadi 100% pelanggan-first**

Lakukan perubahan spesifik berikut:
- Di `QUICK_CATEGORIES`: hapus item `"Foto Produk"` dan `"Desain Kemasan"` (keduanya milik jalur UMKM/Kreator). Pertahankan 6 kategori produk (`Kuliner & Lauk`, `Kopi & Minuman`, `Kue & Roti`, `Jamu & Rempah`, `Batik & Wastra`, `Kriya & Kado`) dan sesuaikan grid-nya (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-6`).
- Di baris CTA hero: pertahankan tombol utama `"Mulai Belanja"` (`/etalase`), dan ganti tombol sekunder `"Asisten Pilih Mitra"` (`/#simulasi-saw`) menjadi tombol ramah pembeli `"Lihat Peta Kecamatan"` (`/etalase#peta-klaster` atau `/etalase`) atau tautan ringan `"Cara Belanja"` (`/#cara-belanja`).
- Di sub-copy & badge atas hero: tegaskan pembeda *"0% Komisi · Pesan Langsung WA Pemilik · UMKM Lokal Terkurasi"* tanpa menyebut istilah teknis SAW atau Kreator.

- [ ] **Step 2: Buat `frontend/src/components/landing/CustomerHowAndUmkmBridge.tsx`**

Buat satu section penutup beranda yang ringkas (`id="cara-belanja"`), terbagi dua kolom di desktop (`grid-cols-1 lg:grid-cols-12`):
- **Kolom kiri (7 kolom) — "Belanja semudah marketplace, tanpa potongan aplikasi":** 3 langkah bernomor (`01 Cari Produk Sekitar`, `02 Klik + Catat Pesanan`, `03 Kirim Langsung ke WA Pemilik`) yang menjelaskan secara instan kenapa situs ini *seperti Shopee, tapi bukan Shopee*.
- **Kolom kanan (5 kolom) — Kartu Jembatan ke Jalur UMKM (rapi, kontras jelas, tidak mengganggu):** Judul *"Punya UMKM atau Jasa Kreatif Lokal?"*, 1 kalimat ringkas (*"Buka toko digital 0% komisi, pilih tema tanpa coding, dan temukan kreator/pemasok lewat SAW."*), serta tombol utama `"Pelajari Ruang Khusus UMKM →"` menuju `/untuk-umkm` dan tautan sekunder `"Masuk Akun"` (`/masuk`).

- [ ] **Step 3: Verifikasi lint**

Run: `npm --prefix frontend run lint`
Expected: PASS tanpa error.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/landing/LandingHeroMotion.tsx frontend/src/components/landing/CustomerHowAndUmkmBridge.tsx
git commit -m "feat(frontend): streamline buyer hero and add UMKM landing bridge component"
```

---

### Task 4: Buat Halaman Khusus `/untuk-umkm` dan Rampingkan Beranda `/`

**Files:**
- Create: `frontend/src/components/landing/UmkmLandingHero.tsx`
- Create: `frontend/src/app/untuk-umkm/page.tsx`
- Modify: `frontend/src/app/page.tsx`

**Interfaces:**
- Consumes: `getSession` (`@/lib/auth/session`), `getDampakStats` (`@/lib/api-client`), `PublicNavbar`, `FooterMast`, `HomepageTransformationProof`, `StorefrontThemeShowcase`, `StickyPillarDiptych`, `LandingSawPlayground`, `HowItWorksAndFaq`, `CustomerHowAndUmkmBridge`
- Produces:
  - Route `/untuk-umkm` (Next.js App Router Server Component)
  - Route `/` (diperbarui menjadi 4 blok pelanggan)

- [ ] **Step 1: Buat `frontend/src/components/landing/UmkmLandingHero.tsx`**

Komponen hero khusus pelaku usaha yang menerima `{ metrics: { umkmCount: number; kreatorCount: number; keputusanCount: number }; workspaceHref?: string | null }`:
- Badge: `"Ruang Khusus UMKM & Kreator Lokal Semarang"`
- Judul: *"Buka toko digital 0% komisi, naik kelas bareng kreator & data SAW."*
- 3 CTA yang jelas:
  - Jika `workspaceHref` ada (sudah login): tombol utama `"Buka Dashboard Saya"` (`workspaceHref`). Jika belum login: `"Buka Toko Gratis"` (`/daftar`) dan `"Coba Akun Demo"` (`/masuk`).
  - Tautan sekunder: `"Lihat Galeri Kreator Lokal"` (`/kreator-lokal`) dan `"Coba Simulasi SAW"` (`#simulasi-saw`).
- Baris metrik ringkas: `Gerai UMKM Aktif`, `Kreator Terverifikasi`, `Keputusan SAW Tercatat`.

- [ ] **Step 2: Buat `frontend/src/app/untuk-umkm/page.tsx`**

Susun halaman `/untuk-umkm` dengan urutan cerita yang runtut untuk pelaku usaha dan juri lomba:
1. Metadata SEO (`title: "Untuk UMKM & Kreator — Pasar Lokal Pintar"`, `description` yang jelas).
2. `<PublicNavbar currentUser={session} />` (dalam `Suspense` + `PublicNavbarSkeleton`, mengikuti pola `app/page.tsx`).
3. `<UmkmLandingHero />` (membaca `getDampakStats()` secara aman dengan `.catch(() => null)`).
4. `<HomepageTransformationProof />` (bukti before/after foto & kemasan bareng Kreator).
5. `<StorefrontThemeShowcase />` (demo 10 tema toko tanpa coding).
6. `<StickyPillarDiptych />` (3 pilar ekosistem).
7. `<LandingSawPlayground />` (anchor `#simulasi-saw`).
8. `<HowItWorksAndFaq />` (anchor `#cara-kerja`).
9. `<FooterMast />`.

- [ ] **Step 3: Rampingkan `frontend/src/app/page.tsx` menjadi 4 blok pelanggan**

Hapus import dan render `HomepageTransformationProof`, `StorefrontThemeShowcase`, `StickyPillarDiptych`, `LandingSawPlayground`, dan `HowItWorksAndFaq` dari `frontend/src/app/page.tsx`. Susunan akhir `<main>` di `/`:
1. `LandingHeroMotion`
2. `WeeklyFeaturedProducts`
3. `FeaturedStorefronts`
4. `CustomerHowAndUmkmBridge`

- [ ] **Step 4: Verifikasi build & lint**

Run: `npm --prefix frontend run lint && npm --prefix frontend run build`
Expected: PASS, rute `/` dan `/untuk-umkm` ter-build bersih tanpa warning/error TypeScript.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/landing/UmkmLandingHero.tsx frontend/src/app/untuk-umkm/page.tsx frontend/src/app/page.tsx
git commit -m "feat(frontend): split dedicated /untuk-umkm landing page and streamline buyer homepage"
```

---

### Task 5: Selaraskan Navigasi Publik, Mobile Dock, Footer, Command Palette & Sitemap

**Files:**
- Modify: `frontend/src/components/layout/PublicNavbar.tsx:37-43,148-152`
- Modify: `frontend/src/components/layout/MobileBottomNav.tsx:53-81`
- Modify: `frontend/src/components/layout/FooterMast.tsx:56-98`
- Modify: `frontend/src/components/ui/CommandPalette.tsx:32-77`
- Modify: `frontend/src/app/sitemap.ts:10-18`

**Interfaces:**
- Consumes: route `/untuk-umkm` dan anchor `/untuk-umkm#simulasi-saw`, `/untuk-umkm#cara-kerja`
- Produces: Navigasi publik yang konsisten di desktop, mobile, footer, pintasan `Ctrl+K`, dan `sitemap.xml`

- [ ] **Step 1: Perbarui `PublicNavbar.tsx`**

Ubah `NAV_LINKS` menjadi 3 menu inti:
```ts
const NAV_LINKS = [
  { href: "/etalase", label: "Katalog" },
  { href: "/untuk-umkm", label: "Untuk UMKM" },
  { href: "/dampak", label: "Dampak" },
];
```
Sederhanakan pengecekan `active` (tidak perlu lagi pengecualian `/#simulasi-saw`).

- [ ] **Step 2: Perbarui `MobileBottomNav.tsx`**

Ubah array `tabs` (5 item) menjadi:
- `Beranda` (`/`, ikon `House`)
- `Katalog` (`/etalase`, ikon `Storefront`)
- `Disimpan` (`/etalase?tersimpan=1`, ikon `BookmarkSimple`, tetap menampilkan `badge: savedCount`)
- `Untuk UMKM` (`/untuk-umkm`, ikon `Briefcase` atau `Sparkle`/`Palette`, `active: pathname.startsWith("/untuk-umkm")`)
- `Akun` (`/masuk`, ikon `UserCircle`)

- [ ] **Step 3: Perbarui `FooterMast.tsx`**

- Di kolom **Belanja & Jelajah**: tampilkan `Beranda Produk` (`/`), `Katalog UMKM` (`/etalase`), `Laporan Dampak SDG 8` (`/dampak`).
- Di kolom **Dashboard Mitra / Untuk UMKM**: tambahkan `Halaman Khusus UMKM` (`/untuk-umkm`), `Galeri Kreator Lokal` (`/kreator-lokal`), `Simulasi Pilih Mitra (SAW)` (`/untuk-umkm#simulasi-saw`), `Masuk Akun` (`/masuk`), `Buka Toko Gratis` (`/daftar`).
- Pastikan tidak ada lagi tautan ke `/#simulasi-saw` atau `/#cara-kerja`.

- [ ] **Step 4: Perbarui `CommandPalette.tsx` dan `sitemap.ts`**

- Di `CommandPalette.tsx`: ubah item `home` label menjadi `"Beranda Belanja UMKM"` (hint: `"Produk dan toko UMKM lokal sekitar, 0% komisi"`), dan tambahkan item `untuk-umkm` (`href: "/untuk-umkm"`, label `"Untuk UMKM & Kreator"`, keywords `"umkm buka toko saw kreator tema qr"`).
- Di `sitemap.ts`: tambahkan `{ url: `${siteUrl}/untuk-umkm`, lastModified: now, changeFrequency: "weekly", priority: 0.9 }` ke `staticRoutes`.

- [ ] **Step 5: Verifikasi menyeluruh (Test + Lint + Build)**

Run:
```bash
npm --prefix frontend test
npm --prefix frontend run lint
npm --prefix frontend run build
```
Expected: Semua test Vitest lulus, ESLint bersih, Next.js production build sukses tanpa error.

- [ ] **Step 6: Commit**

```bash
git add frontend/src/components/layout/PublicNavbar.tsx frontend/src/components/layout/MobileBottomNav.tsx frontend/src/components/layout/FooterMast.tsx frontend/src/components/ui/CommandPalette.tsx frontend/src/app/sitemap.ts
git commit -m "feat(frontend): align public navigation, mobile dock, footer, and command palette with two-lane flow"
```
