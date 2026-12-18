# Penataan & Cleanup Lanjutan Implementation Plan

> **Status:** Selesai seluruhnya (Task 1–4 telah diimplementasikan pada commit `8acc3cf`, `ffad1da`, `290c465`, dan `3c24ea8`). Langkah checkbox di bawah ditandai selesai untuk arsip.

**Goal:** Merapikan lanjutan halaman publik (`/` dan `/untuk-umkm`), membersihkan dead code serta duplikasi komponen frontend, mengoptimalkan batas Server/Client Component + aksesibilitas keyboard, dan menyeragamkan error handling `auth.go` serta lockfile root secara bertahap (satu task = satu commit lokal).

**Architecture:** Pekerjaan dibagi menjadi 4 task mandiri yang bisa dijalankan satu per satu mulai dari baseline commit `096f3aa`. Task 1 merampingkan UX & copy beranda (`/`); Task 2 membersihkan komponen mati dan tumpang tindih hero `/untuk-umkm`; Task 3 mengoptimalkan Server/Client boundaries, React `cache()` pada sesi, helper peran, `useDeferredValue`, serta focus-visible; Task 4 menyeragamkan error DB di `backend/controllers/auth.go` dan menyinkronkan status `package-lock.json` di root.

**Tech Stack:** Next.js 16.4 (App Router, `cacheComponents: true`), React 19.3, TypeScript 5, Tailwind CSS v4, Motion (`motion/react`), Phosphor Icons (`@phosphor-icons/react` & `/dist/ssr`), Vitest 5.1, Go Fiber + GORM.

**Spec:** [2026-12-16-customer-first-flow-design.md](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana-30fc7fa/docs/superpowers/specs/2026-12-16-customer-first-flow-design.md) dan [DESIGN.md](file:///home/najah/Documents/Lomba%20Website%20Bulan%20Desember/NggkTauMauKemana-30fc7fa/DESIGN.md).

## Global Constraints

- **Rute dan fitur eksisting tetap utuh:** Jangan memutus `/etalase`, `/etalase/[slug]`, `/kreator-lokal`, `/dampak`, `/untuk-umkm`, `/masuk`, `/daftar`, `/umkm/*`, `/kreator`, `/admin`, maupun kontrak API `/api/v1/*`.
- **Aturan Next.js 16 (`AGENTS.md`):** Ikuti pola Next.js 16 (`frontend/node_modules/next/dist/docs/`), gunakan `cache` dari `react` untuk deduplikasi baca sesi per-render pass di Server Component, dan hindari `"use client"` pada komponen presentasional statis.
- **Sistem desain (`DESIGN.md`):** Gunakan token CSS di `src/styles/tokens.css`, animasi GPU (`transform`/`opacity`) via `motion/react` dengan `useReducedMotion()`, tanpa `transition: all`, dan indikator fokus `:focus-visible` yang jelas.
- **Kebersihan commit:** Jangan push ke remote otomatis; buat 1 commit lokal per task yang selesai dan lolos verifikasi.
- **Verifikasi wajib per task frontend:** `npm --prefix frontend test`, `npm --prefix frontend run lint`, dan `./frontend/node_modules/.bin/tsc -p frontend/tsconfig.json --noEmit`. Verifikasi akhir juga menjalankan `npm --prefix frontend run build` dan `cd backend && go test ./... && go vet ./...`.

## Review Focus

- **Pemetaan payload `toWaBagInput(pick)`:** Saat produk di `WeeklyFeaturedProducts` memiliki kontak kosong atau harga valid, `toWaBagInput` harus memetakan `storeSlug`, `storeName`, `storeContact`, `productId`, `productName`, `harga`, dan `foto` secara presisi tanpa mutasi objek asal (dipin oleh unit test di `featured-products.test.ts`).
- **Reset filter di `FeaturedStorefronts` setelah search dihapus:** Saat kombinasi koleksi tematik + chip kebutuhan menghasilkan 0 gerai, tombol *"Tampilkan Semua Gerai"* / *"Atur ulang filter"* harus mereset `activeCollection` ke `null` dan `activeNeed` ke `"semua"` dalam satu klik.
- **Helper peran `getRoleWorkspaceMeta(role)`:** Input `null`, `undefined`, atau peran tak dikenal harus mengembalikan `null` tanpa melempar error, sementara `"UMKM"`, `"KREATOR"`, dan `"ADMIN"` mengembalikan rute dan label konsisten di `PublicNavbar` dan `/untuk-umkm` (dipin oleh unit test di `workspace.test.ts`).
- **Komposisi `FooterMast` (`ctaSlot`):** Ketika `ctaSlot` tidak dikirim (`undefined`), `FooterMast` tetap menampilkan CTA band bawaan untuk 13 halaman lain; ketika `ctaSlot={null}` dikirim dari `page.tsx`, hanya CTA band yang disembunyikan tanpa memengaruhi direktori footer (diverifikasi via `tsc` dan `next build`).
- **Klasifikasi error DB di `backend/controllers/auth.go`:** Error selain `gorm.ErrRecordNotFound` (misalnya koneksi DB terputus saat `Register` atau `Me`) tidak boleh dianggap sebagai "email belum terdaftar" atau `404 NOT_FOUND`, melainkan harus mengembalikan `500 DB_ERROR` (dipin oleh `auth_test.go`).

---

### Task 1 (Tahap 2): Merapikan Redundansi Filter & Copy Beranda (`/`)

**Files:**
- Modify: `frontend/src/lib/featured-products.ts`
- Modify: `frontend/src/lib/featured-products.test.ts`
- Modify: `frontend/src/components/landing/WeeklyFeaturedProducts.tsx`
- Modify: `frontend/src/components/landing/FeaturedStorefronts.tsx`
- Modify: `frontend/src/components/landing/CustomerHowAndUmkmBridge.tsx:14-30`

**Interfaces:**
- Consumes: `FeaturedProductPick` from `@/lib/featured-products`, `WaBagEntry` from `@/lib/wa-bag-store`
- Produces:
  - `export function toWaBagInput(pick: FeaturedProductPick): Omit<WaBagEntry, "qty">` in `frontend/src/lib/featured-products.ts`

- [x] **Step 1: Tulis unit test yang gagal untuk `toWaBagInput`**

Tambahkan test di `frontend/src/lib/featured-products.test.ts`:

```ts
import {
  collectWeeklyProducts,
  extractProductDistricts,
  filterWeeklyProducts,
  toWaBagInput,
} from "./featured-products";

it("maps FeaturedProductPick into WaBagEntry input payload", () => {
  const [pick] = collectWeeklyProducts([
    makeUmkm({
      id: "1",
      slug: "kopi-roti-senja",
      namaUsaha: "Kedai Kopi Senja",
      kontak: "08123456789",
    }),
  ]);

  expect(toWaBagInput(pick)).toEqual({
    storeSlug: "kopi-roti-senja",
    storeName: "Kedai Kopi Senja",
    storeContact: "08123456789",
    productId: "p-1",
    productName: "Produk 1",
    harga: 20000,
    foto: "/images/p.jpg",
  });
});
```

- [x] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm --prefix frontend test -- src/lib/featured-products.test.ts`
Expected: FAIL (`toWaBagInput is not a function` / import error).

- [x] **Step 3: Implementasikan `toWaBagInput` dan pakai di `WeeklyFeaturedProducts.tsx`**

Di `frontend/src/lib/featured-products.ts`, impor `type WaBagEntry` dari `./wa-bag-store` dan tambahkan `export function toWaBagInput(pick: FeaturedProductPick): Omit<WaBagEntry, "qty">` yang memetakan field produk & toko. Di `frontend/src/components/landing/WeeklyFeaturedProducts.tsx`, gantikan ketiga blok payload `addWaBagItem({ ... })` (tombol tambah, `-`, `+`) dengan `toWaBagInput(item)`.

- [x] **Step 4: Jalankan test untuk memastikan lulus**

Run: `npm --prefix frontend test -- src/lib/featured-products.test.ts`
Expected: PASS.

- [x] **Step 5: Sederhanakan `FeaturedStorefronts.tsx` agar fokus pada koleksi tematik & gerai**

Di `frontend/src/components/landing/FeaturedStorefronts.tsx`:
- Hapus input pencarian kedua (`#beranda-cari-cepat`), state `query` & `activeCategory`, list `categories`, dan tab kategori duplikat di bawahnya.
- Pertahankan 4 kartu `CURATED_COLLECTIONS` (`Sarapan & Kopi Pagi`, `Jamu & Olahan Dapur`, `Wastra & Batik`, `Kriya & Keramik`) dan baris 5 chip kebutuhan (`Semua`, `Buka`, `≤ Rp 25rb`, `Kado`, `Oleh-oleh`) dalam satu bar ringkas bersama tombol `Atur ulang filter` (muncul saat `activeCollection !== null || activeNeed !== "semua"`).
- Ubah tombol CTA kanan atas menjadi `href="/etalase"` (`Buka semua {items.length} gerai`) dan rapikan pesan empty-state agar sesuai dengan kondisi filter tanpa kata pencarian.
- Hapus import icon `MagnifyingGlass` dan `X` jika tidak lagi dipakai.

- [x] **Step 6: Seragamkan copy aksi pesan di `CustomerHowAndUmkmBridge.tsx`**

Di `frontend/src/components/landing/CustomerHowAndUmkmBridge.tsx:22`, ubah `title: "Klik + Catat Pesanan"` menjadi `title: "Klik + Catat WA"` agar konsisten dengan tombol `+ Catat WA` di `WeeklyFeaturedProducts.tsx` dan `StorefrontLivePreview.tsx`.

- [x] **Step 7: Verifikasi lengkap & commit lokal**

Run: `npm --prefix frontend test && npm --prefix frontend run lint && ./frontend/node_modules/.bin/tsc -p frontend/tsconfig.json --noEmit`
Expected: seluruh test lulus, ESLint & `tsc` keluar dengan kode 0.

```bash
git add frontend/src/lib/featured-products.ts frontend/src/lib/featured-products.test.ts frontend/src/components/landing/WeeklyFeaturedProducts.tsx frontend/src/components/landing/FeaturedStorefronts.tsx frontend/src/components/landing/CustomerHowAndUmkmBridge.tsx
git commit -m "refactor(home): deduplicate homepage filters, unify WA copy, and extract bag payload helper"
```

---

### Task 2 (Tahap 3): Cleanup Dead Code & Kurangi Pengulangan Narasi `/untuk-umkm`

**Files:**
- Delete: `frontend/src/components/landing/StickyPillarDiptych.tsx`
- Modify: `frontend/src/components/landing/LandingHeroMotion.tsx`
- Modify: `frontend/src/app/page.tsx`
- Modify: `frontend/src/components/landing/UmkmLandingHero.tsx`
- Modify: `frontend/src/components/landing/UmkmOfferingsSection.tsx`

**Interfaces:**
- Produces:
  - `export function LandingHeroMotion({ umkmCount }: { umkmCount: number })` in `frontend/src/components/landing/LandingHeroMotion.tsx`

- [x] **Step 1: Pastikan `StickyPillarDiptych` tidak punya referensi tersisa, lalu hapus**

Run: `rg -n "StickyPillarDiptych" frontend/`
Expected: hanya muncul di `frontend/src/components/landing/StickyPillarDiptych.tsx`.
Hapus `frontend/src/components/landing/StickyPillarDiptych.tsx`.

- [x] **Step 2: Bersihkan prop & import sisa di `LandingHeroMotion.tsx` dan `page.tsx`**

- Di `frontend/src/components/landing/LandingHeroMotion.tsx`: hapus `import * as React from "react";` yang tidak dipakai, hapus interface `HeroMetrics`, dan ubah signature komponen menjadi `export function LandingHeroMotion({ umkmCount }: { umkmCount: number })` (pakai `{umkmCount} Gerai UMKM Terkurasi`).
- Di `frontend/src/app/page.tsx`: hapus perhitungan `kreatorCount` & `keputusanCount` yang tidak dipakai dan oper `<LandingHeroMotion umkmCount={umkmCount} />` (dan `umkmCount={21}` pada Suspense fallback).

- [x] **Step 3: Kurangi tumpang tindih antara `UmkmLandingHero.tsx` dan `UmkmOfferingsSection.tsx`**

- Di `frontend/src/components/landing/UmkmLandingHero.tsx`: ubah kartu kanan (`Peta 3 Lompatan Naik Kelas` → `Navigasi Cepat Fasilitas`) agar lebih ringkas — tampilkan ringkasan 1 kalimat + 1 poin inti per langkah (tanpa mengulang paragraf & daftar bullet panjang yang sudah dijabarkan rinci di `UmkmOfferingsSection`), dan pastikan link tiap langkah langsung menuju `#paket-tema-toko`, `/kreator-lokal?smart=1`, dan `#simulasi-saw`.
- Di `frontend/src/components/landing/UmkmOfferingsSection.tsx`: hapus blok strip `DIFFERENCES` ke-2 (`0% Potongan Komisi` / `Pelanggan Langsung ke WA Anda` / `Dibantu Naik Kelas`) beserta array `DIFFERENCES` dan import ikon `ShieldCheck` / `WhatsappLogo` yang hanya dipakai di strip tersebut agar bagian pengantar `/untuk-umkm` padat dan segera masuk ke demo interaktif.

- [x] **Step 4: Verifikasi lengkap & commit lokal**

Run: `npm --prefix frontend test && npm --prefix frontend run lint && ./frontend/node_modules/.bin/tsc -p frontend/tsconfig.json --noEmit`
Expected: seluruh test lulus, ESLint & `tsc` keluar dengan kode 0.

```bash
git rm frontend/src/components/landing/StickyPillarDiptych.tsx
git add frontend/src/components/landing/LandingHeroMotion.tsx frontend/src/app/page.tsx frontend/src/components/landing/UmkmLandingHero.tsx frontend/src/components/landing/UmkmOfferingsSection.tsx
git commit -m "refactor(landing): remove dead StickyPillarDiptych, prune hero props, and tighten /untuk-umkm copy"
```

---

### Task 3 (Tahap 4): Server/Client Boundaries, Deduplikasi Session, Komposisi Footer & Aksesibilitas

**Files:**
- Create: `frontend/src/lib/auth/workspace.ts`
- Create: `frontend/src/lib/auth/workspace.test.ts`
- Modify: `frontend/src/lib/auth/session.ts`
- Modify: `frontend/src/app/untuk-umkm/page.tsx`
- Modify: `frontend/src/components/layout/PublicNavbar.tsx`
- Modify: `frontend/src/components/landing/UmkmOfferingsSection.tsx`
- Modify: `frontend/src/components/landing/CustomerHowAndUmkmBridge.tsx`
- Modify: `frontend/src/components/landing/WeeklyFeaturedProducts.tsx`
- Modify: `frontend/src/components/layout/FooterMast.tsx`
- Modify: `frontend/src/app/page.tsx`

**Interfaces:**
- Consumes: `UserRole` from `@/lib/auth/token`
- Produces:
  - `export interface RoleWorkspaceMeta { href: string; label: string }` in `frontend/src/lib/auth/workspace.ts`
  - `export function getRoleWorkspaceMeta(role: UserRole | null | undefined): RoleWorkspaceMeta | null` in `frontend/src/lib/auth/workspace.ts`
  - `export function FooterMast({ ctaSlot }: { ctaSlot?: React.ReactNode } = {})` in `frontend/src/components/layout/FooterMast.tsx`

- [x] **Step 1: Tulis unit test yang gagal untuk `getRoleWorkspaceMeta`**

Buat `frontend/src/lib/auth/workspace.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { getRoleWorkspaceMeta } from "./workspace";

describe("getRoleWorkspaceMeta", () => {
  it("returns matching workspace href and label for every known role", () => {
    expect(getRoleWorkspaceMeta("UMKM")).toEqual({ href: "/umkm", label: "Kokpit UMKM" });
    expect(getRoleWorkspaceMeta("KREATOR")).toEqual({ href: "/kreator", label: "Studio Kreator" });
    expect(getRoleWorkspaceMeta("ADMIN")).toEqual({ href: "/admin", label: "Panel Kurasi" });
  });

  it("returns null when user is signed out", () => {
    expect(getRoleWorkspaceMeta(null)).toBeNull();
    expect(getRoleWorkspaceMeta(undefined)).toBeNull();
  });
});
```

- [x] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm --prefix frontend test -- src/lib/auth/workspace.test.ts`
Expected: FAIL (`Cannot find module './workspace'`).

- [x] **Step 3: Implementasikan `getRoleWorkspaceMeta` dan wrap `getSession` / `getAuthToken` dengan `cache()`**

- Buat `frontend/src/lib/auth/workspace.ts` dengan mapping `UMKM -> { href: "/umkm", label: "Kokpit UMKM" }`, `KREATOR -> { href: "/kreator", label: "Studio Kreator" }`, `ADMIN -> { href: "/admin", label: "Panel Kurasi" }`.
- Di `frontend/src/lib/auth/session.ts`: impor `{ cache } from "react"`, lalu bungkus `getSession` dan `getAuthToken` dengan `cache(async () => ...)` agar pemanggilan ganda dalam satu render pass (seperti di `untuk-umkm/page.tsx`) terdeduplikasi.
- Pakai `getRoleWorkspaceMeta` di `frontend/src/app/untuk-umkm/page.tsx` dan `frontend/src/components/layout/PublicNavbar.tsx`.

- [x] **Step 4: Jalankan test `workspace.test.ts` untuk memastikan lulus**

Run: `npm --prefix frontend test -- src/lib/auth/workspace.test.ts`
Expected: PASS (2 tests).

- [x] **Step 5: Ubah `UmkmOfferingsSection.tsx` & `CustomerHowAndUmkmBridge.tsx` jadi Server Components**

- Di `frontend/src/components/landing/UmkmOfferingsSection.tsx` dan `frontend/src/components/landing/CustomerHowAndUmkmBridge.tsx`: hapus direktif `"use client";` di baris 1 dan ubah import ikon dari `@phosphor-icons/react` ke `@phosphor-icons/react/dist/ssr`.

- [x] **Step 6: Optimalkan ketikan di `WeeklyFeaturedProducts.tsx` & fokus kontrol `PublicNavbar.tsx`**

- Di `frontend/src/components/landing/WeeklyFeaturedProducts.tsx`: tambahkan `const deferredQuery = React.useDeferredValue(query);` dan pakai `deferredQuery` pada `useMemo` `allMatched` supaya ketikan di `#home-catalog-search` tetap ringan saat daftar membesar.
- Di `frontend/src/components/layout/PublicNavbar.tsx`: pada `<select id="global-nav-district">` (baris 127–138), ganti `focus:outline-none` dengan `bg-[var(--color-paper)] text-[var(--color-ink-2)] rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-focus)]` agar indikator fokus keyboard terlihat jelas dan warna dropdown aman di mode gelap OS.

- [x] **Step 7: Rapikan komposisi `FooterMast.tsx` tanpa boolean prop**

- Di `frontend/src/components/layout/FooterMast.tsx`: ekstrak blok Row 1 menjadi komponen internal `DefaultFooterCtaBand()`, ubah signature `FooterMast` menjadi `export function FooterMast({ ctaSlot }: { ctaSlot?: React.ReactNode } = {})`, dan render `ctaSlot === undefined ? <DefaultFooterCtaBand /> : ctaSlot`.
- Di `frontend/src/app/page.tsx`: ubah `<FooterMast hideCtaBand />` menjadi `<FooterMast ctaSlot={null} />` (13 pemanggil `<FooterMast />` lainnya tidak perlu diubah).

- [x] **Step 8: Verifikasi lengkap & commit lokal**

Run: `npm --prefix frontend test && npm --prefix frontend run lint && ./frontend/node_modules/.bin/tsc -p frontend/tsconfig.json --noEmit`
Expected: seluruh test lulus, ESLint & `tsc` keluar dengan kode 0.

```bash
git add frontend/src/lib/auth/workspace.ts frontend/src/lib/auth/workspace.test.ts frontend/src/lib/auth/session.ts frontend/src/app/untuk-umkm/page.tsx frontend/src/app/page.tsx frontend/src/components/layout/PublicNavbar.tsx frontend/src/components/layout/FooterMast.tsx frontend/src/components/landing/UmkmOfferingsSection.tsx frontend/src/components/landing/CustomerHowAndUmkmBridge.tsx frontend/src/components/landing/WeeklyFeaturedProducts.tsx
git commit -m "perf(frontend): convert static sections to RSC, cache session reads, and refine focus/composition"
```

---

### Task 4 (Tahap 5): Konsistensi Error DB di `backend/controllers/auth.go` & Sinkronisasi Root Lockfile

**Files:**
- Modify: `backend/controllers/auth.go:135-140,235-247`
- Create: `backend/controllers/auth_test.go`
- Check/Sync: `package.json`, `package-lock.json`

**Interfaces:**
- Produces:
  - `func isRecordNotFound(err error) bool` (helper unexported di package `controllers` untuk konsistensi di `Login`, `Register`, dan `Me`)

- [x] **Step 1: Tulis unit test yang gagal di `backend/controllers/auth_test.go`**

Buat `backend/controllers/auth_test.go` yang menguji:
1. `TestIsRecordNotFound`: memastikan `gorm.ErrRecordNotFound` dan wrapped error `fmt.Errorf("wrap: %w", gorm.ErrRecordNotFound)` bernilai `true`, sedangkan `nil` dan `errors.New("connection refused")` bernilai `false`.
2. `TestRegisterAndMe_ClosedDBReturns500`: menggunakan helper `setupBursaTestDB` lalu menutup `*sql.DB` (`sqlDB.Close()`), memasang middleware test ringan yang mengisi `c.Locals("userId", "usr_1")` untuk rute `Me`, lalu memastikan request ke `Me` dan `Register` mengembalikan HTTP `500` dengan kode `"DB_ERROR"` (bukan `404 NOT_FOUND` atau lolos cek email).

- [x] **Step 2: Jalankan test Go untuk memastikan gagal**

Run: `cd backend && go test -v ./controllers -run "TestIsRecordNotFound|TestRegisterAndMe_ClosedDBReturns500"`
Expected: FAIL (`undefined: isRecordNotFound`).

- [x] **Step 3: Implementasikan `isRecordNotFound` dan terapkan di `Login`, `Register`, serta `Me`**

Di `backend/controllers/auth.go`:
- Tambahkan `func isRecordNotFound(err error) bool { return err != nil && errors.Is(err, gorm.ErrRecordNotFound) }`.
- Di `Login`: pakai `isRecordNotFound(err)`.
- Di `Register` (baris 136): ubah pengecekan `Where("email = ?", req.Email).First(&existing).Error` menjadi:
  - `err == nil` → `409 EMAIL_EXISTS`
  - `!isRecordNotFound(err)` → log error dan kembalikan `500 DB_ERROR`
- Di `Me` (baris 244): bedakan `isRecordNotFound(err)` (`404 NOT_FOUND`) vs error lain (log error dan kembalikan `500 DB_ERROR`).

- [x] **Step 4: Jalankan seluruh suite test & vet Go**

Run: `cd backend && go test -v ./... && go vet ./...`
Expected: PASS pada semua paket tanpa error `go vet`.

- [x] **Step 5: Rapikan status `package-lock.json` di root**

`prisma/seed.ts` mengimpor `./generated/client` (bukan `@prisma/client`), jadi entri `@prisma/client` di `package-lock.json` root adalah sisa yang tidak tercantum di `package.json`:
- Jika ingin melacak lockfile root untuk `prisma`/`tsx`: jalankan `npm install --package-lock-only` agar selaras dengan `package.json`.
- Jika hanya `frontend/package-lock.json` yang ingin dilacak di Git: hapus `package-lock.json` root yang yatim agar `git status` bersih.

- [x] **Step 6: Verifikasi akhir lintas stack & commit lokal**

Run:
- `cd backend && go test ./... && go vet ./...`
- `npm --prefix frontend test && npm --prefix frontend run lint && npm --prefix frontend run build`
Expected: semua test, lint, build produksi Next.js, dan Go test/vet sukses.

```bash
git add backend/controllers/auth.go backend/controllers/auth_test.go
# Tambahkan package.json / package-lock.json bila memilih opsi sinkronisasi root lockfile
git commit -m "fix(backend): distinguish DB lookup errors from not-found in Register and Me"
```
