"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowUpRight,
  Copy,
  DownloadSimple,
  Palette,
  Plus,
  Trash,
  CheckCircle,
  WarningCircle,
  Printer,
  QrCode,
  PencilSimple,
} from "@phosphor-icons/react";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";
import { DialogModal } from "@/components/ui/DialogModal";
import { ImageUploadInput } from "@/components/ui/ImageUploadInput";
import { clientApiFetch } from "@/lib/client-api";
import {
  STOREFRONT_THEMES,
  resolveStorefrontTheme,
  type StorefrontThemeId,
} from "@/lib/storefront-themes";
import { StorefrontLivePreview } from "@/components/themes/StorefrontLivePreview";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";

const emptySubscribe = () => () => {};

interface ProdukData {
  id: string;
  nama: string;
  harga: number;
  deskripsi: string;
  foto: string;
  tersedia?: boolean;
}

interface UmkmProfileData {
  id: string;
  slug: string;
  namaUsaha: string;
  deskripsi: string;
  kategoriId: string;
  lokasiId: string;
  alamatLengkap: string;
  jamBuka: string;
  kontak: string;
  fotoSampul: string;
  temaEtalase?: string;
  statusVerifikasi: string;
  jumlahKunjungan: number;
}

interface SelectOption {
  id: string;
  nama: string;
}

const IMAGE_PRESETS = [
  { label: "Foto Kopi & Roti", value: "/images/hero-umkm-kopi.jpg" },
  { label: "Foto Sambal & Olahan", value: "/images/umkm-kuliner-sambal.jpg" },
  { label: "Foto Fashion & Tenun", value: "/images/umkm-batik-tenun.jpg" },
  { label: "Foto Kriya & Rotan", value: "/images/umkm-kriya-fashion.jpg" },
  { label: "Foto Kemasan Kraft", value: "/images/creator-packaging-design.jpg" },
];

export function UmkmEtalaseManager({
  umkm,
  produkList,
  categories,
  locations,
}: {
  umkm: UmkmProfileData;
  produkList: ProdukData[];
  categories: SelectOption[];
  locations: SelectOption[];
}) {
  const router = useRouter();
  const qrWrapperRef = React.useRef<HTMLDivElement>(null);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Profile state
  const [namaUsaha, setNamaUsaha] = React.useState(umkm.namaUsaha);
  const [deskripsi, setDeskripsi] = React.useState(umkm.deskripsi);
  const [kategoriId, setKategoriId] = React.useState(umkm.kategoriId);
  const [lokasiId, setLokasiId] = React.useState(umkm.lokasiId);
  const [alamatLengkap, setAlamatLengkap] = React.useState(umkm.alamatLengkap);
  const [jamBuka, setJamBuka] = React.useState(umkm.jamBuka);
  const [kontak, setKontak] = React.useState(umkm.kontak);
  const [fotoSampul, setFotoSampul] = React.useState(umkm.fotoSampul || IMAGE_PRESETS[0].value);
  const [temaEtalase, setTemaEtalase] = React.useState<StorefrontThemeId>(
    resolveStorefrontTheme(umkm.temaEtalase).id
  );
  const [savingTheme, setSavingTheme] = React.useState(false);
  const [savingProfile, setSavingProfile] = React.useState(false);
  const [profileMsg, setProfileMsg] = React.useState<string | null>(null);
  const [profileErr, setProfileErr] = React.useState<string | null>(null);

  // Share & QR Poster Studio state
  const [copied, setCopied] = React.useState(false);
  const [posterOpen, setPosterOpen] = React.useState(false);
  const [posterStyle, setPosterStyle] = React.useState<"pandan" | "monokrom" | "stiker">("pandan");
  const origin = React.useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => ""
  );
  const publicUrl = origin ? `${origin}/etalase/${umkm.slug}` : `/etalase/${umkm.slug}`;

  function handlePrintPoster() {
    if (typeof window === "undefined") return;
    document.body.dataset.printTarget = "sheet";
    const cleanup = () => {
      delete document.body.dataset.printTarget;
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
  }

  // Product form state
  const [prodNama, setProdNama] = React.useState("");
  const [prodHarga, setProdHarga] = React.useState("");
  const [prodDeskripsi, setProdDeskripsi] = React.useState("");
  const [prodFoto, setProdFoto] = React.useState(IMAGE_PRESETS[0].value);
  const [addingProd, setAddingProd] = React.useState(false);
  const [prodErr, setProdErr] = React.useState<string | null>(null);

  // Edit product modal state
  const [editingProd, setEditingProd] = React.useState<ProdukData | null>(null);
  const [editProdNama, setEditProdNama] = React.useState("");
  const [editProdHarga, setEditProdHarga] = React.useState("");
  const [editProdDesc, setEditProdDesc] = React.useState("");
  const [editProdFoto, setEditProdFoto] = React.useState(IMAGE_PRESETS[0].value);
  const [editProdTersedia, setEditProdTersedia] = React.useState(true);
  const [savingProdEdit, setSavingProdEdit] = React.useState(false);
  const [editProdErr, setEditProdErr] = React.useState<string | null>(null);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileErr(null);
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      await clientApiFetch(
        "/api/umkm/etalase",
        {
          method: "PATCH",
          body: JSON.stringify({
            namaUsaha,
            deskripsi,
            kategoriId,
            lokasiId,
            alamatLengkap,
            jamBuka,
            kontak,
            fotoSampul,
            temaEtalase,
          }),
        },
        "Gagal menyimpan profil etalase."
      );
      setProfileMsg("Profil dan paket tema etalase berhasil diperbarui.");
      router.refresh();
    } catch (err) {
      setProfileErr(
        err instanceof Error ? err.message : "Terjadi kendala jaringan saat menyimpan profil."
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleApplyThemeNow(nextThemeId: StorefrontThemeId) {
    setTemaEtalase(nextThemeId);
    setProfileErr(null);
    setProfileMsg(null);
    setSavingTheme(true);
    try {
      await clientApiFetch(
        "/api/umkm/etalase",
        {
          method: "PATCH",
          body: JSON.stringify({ temaEtalase: nextThemeId }),
        },
        "Gagal menyimpan paket tema etalase."
      );
      const chosen = resolveStorefrontTheme(nextThemeId);
      setProfileMsg(`Paket tema "${chosen.name}" berhasil diterapkan ke halaman toko publik Anda.`);
      router.refresh();
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : "Gagal memperbarui paket tema toko.");
    } finally {
      setSavingTheme(false);
    }
  }

  const activeThemeSpec = resolveStorefrontTheme(temaEtalase);
  const previewSampleProd = produkList[0] || {
    id: "sample",
    nama: "Produk Unggulan Gerai",
    harga: 22000,
    deskripsi: "Contoh tampilan kartu menu di etalase publik.",
    foto: fotoSampul || IMAGE_PRESETS[0].value,
  };

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    setProdErr(null);
    const hargaNum = Number(prodHarga);
    if (prodNama.trim().length < 2 || !Number.isFinite(hargaNum) || hargaNum <= 0) {
      setProdErr("Isi nama produk dan harga lebih dari Rp 0.");
      return;
    }

    setAddingProd(true);
    try {
      await clientApiFetch(
        "/api/umkm/produk",
        {
          method: "POST",
          body: JSON.stringify({
            nama: prodNama,
            harga: hargaNum,
            deskripsi: prodDeskripsi || "Produk lokal unggulan buatan usaha kami.",
            foto: prodFoto,
          }),
        },
        "Gagal menambahkan produk."
      );
      setProdNama("");
      setProdHarga("");
      setProdDeskripsi("");
      router.refresh();
    } catch (err) {
      setProdErr(
        err instanceof Error ? err.message : "Gagal menghubungi server saat menambah produk."
      );
    } finally {
      setAddingProd(false);
    }
  }

  function openEditProduct(item: ProdukData) {
    setEditProdErr(null);
    setEditingProd(item);
    setEditProdNama(item.nama);
    setEditProdHarga(String(item.harga));
    setEditProdDesc(item.deskripsi);
    setEditProdFoto(item.foto || IMAGE_PRESETS[0].value);
    setEditProdTersedia(item.tersedia ?? true);
  }

  async function handleUpdateProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProd) return;
    setEditProdErr(null);
    const hargaNum = Number(editProdHarga);
    if (editProdNama.trim().length < 2 || !Number.isFinite(hargaNum) || hargaNum <= 0) {
      setEditProdErr("Isi nama produk minimal 2 karakter dan harga lebih dari Rp 0.");
      return;
    }

    setSavingProdEdit(true);
    try {
      await clientApiFetch(
        `/api/umkm/produk/${encodeURIComponent(editingProd.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            nama: editProdNama.trim(),
            harga: hargaNum,
            deskripsi: editProdDesc.trim(),
            foto: editProdFoto,
            tersedia: editProdTersedia,
          }),
        },
        "Gagal memperbarui produk."
      );
      setEditingProd(null);
      router.refresh();
    } catch (err) {
      setEditProdErr(err instanceof Error ? err.message : "Gagal memperbarui produk.");
    } finally {
      setSavingProdEdit(false);
    }
  }

  async function handleToggleProductAvailability(item: ProdukData) {
    setProdErr(null);
    try {
      await clientApiFetch(
        `/api/umkm/produk/${encodeURIComponent(item.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ tersedia: !(item.tersedia ?? true) }),
        },
        "Gagal mengubah status tampil produk."
      );
      router.refresh();
    } catch (err) {
      setProdErr(err instanceof Error ? err.message : "Gagal mengubah status tampil produk.");
    }
  }

  async function handleDeleteProduct(id: string) {
    setProdErr(null);
    try {
      await clientApiFetch(
        `/api/umkm/produk/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        "Gagal menghapus produk."
      );
      router.refresh();
    } catch (err) {
      setProdErr(err instanceof Error ? err.message : "Gagal menghapus produk.");
    }
  }

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  }

  function handleDownloadQrSvg() {
    const svg = qrWrapperRef.current?.querySelector("svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svg);
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `qr-etalase-${umkm.slug}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      {/* Studio Paket Tema & Desain Toko Tanpa Coding */}
      <BentoCard as="section" aria-labelledby="studio-tema-heading" className="p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-accent)]">
              <Palette size={15} weight="fill" aria-hidden="true" />
              <span>Paket Tema Siap Pakai Tanpa Coding</span>
            </div>
            <h2 id="studio-tema-heading" className="title-1 text-[var(--color-ink)]">
              Pilih Paket Tema &amp; Desain Toko Publik Anda
            </h2>
            <p className="body-6 text-[var(--color-ink-2)] max-w-[64ch]">
              Klik salah satu dari {STOREFRONT_THEMES.length} paket tema siap pakai (termasuk edisi
              Brutalist Grid, Sky Cerulean, dan Nusantara) untuk mengatur desain katalog publik secara
              instan.
            </p>
          </div>

          <Link
            href={`/etalase/${umkm.slug}`}
            className="btn btn--secondary btn--sm shrink-0 self-start md:self-auto"
          >
            <span>Buka Etalase Publik</span>
            <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: 8 Selectable Theme Packages */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {STOREFRONT_THEMES.map((theme, idx) => {
              const selected = temaEtalase === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  disabled={savingTheme}
                  onClick={() => handleApplyThemeNow(theme.id)}
                  aria-pressed={selected}
                  className={cn(
                    "relative text-left p-4 rounded-[12px] transition-colors cursor-pointer flex flex-col justify-between gap-3",
                    selected
                      ? "brutalist-card bg-[var(--color-paper-2)] border-[var(--color-accent)]"
                      : "fx-offset-interactive"
                  )}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold num text-[var(--color-muted)] mr-1">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        {theme.swatches.map((hex) => (
                          <span
                            key={hex}
                            aria-hidden="true"
                            className="h-4 w-4 rounded-[4px] border border-[var(--color-rule-2)]"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-[6px] text-[11px] font-bold",
                          selected
                            ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                            : "fx-bevel-light text-[var(--color-ink-2)]"
                        )}
                      >
                        {selected ? "Aktif" : theme.badge}
                      </span>
                    </div>

                    <div>
                      <p className="title-3 text-[var(--color-ink)]">{theme.name}</p>
                      <p className="caption-2 mt-0.5 line-clamp-2">{theme.description}</p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-accent)]">
                    <CheckCircle size={14} weight={selected ? "fill" : "duotone"} aria-hidden="true" />
                    <span>
                      {selected
                        ? savingTheme
                          ? "Menyimpan tema..."
                          : "Tema sedang dipakai"
                        : "Klik untuk terapkan"}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Shared Live Morphing Storefront Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <StorefrontLivePreview
              theme={activeThemeSpec}
              storeName={namaUsaha || umkm.namaUsaha}
              storeSlug={umkm.slug}
              description={deskripsi}
              openHours={jamBuka}
              coverImage={fotoSampul || IMAGE_PRESETS[0].value}
              sampleProduct={{
                nama: previewSampleProd.nama,
                harga: previewSampleProd.harga,
                foto: previewSampleProd.foto || fotoSampul || IMAGE_PRESETS[0].value,
              }}
            />
          </div>
        </div>
      </BentoCard>

      {/* Top Share & QR Studio */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-6 space-y-6">
          <div className="space-y-1 border-b border-[var(--color-rule)] pb-4">
            <h2 className="title-1 text-[var(--color-ink)]">Profil Usaha &amp; Lokasi</h2>
            <p className="body-6 text-[var(--color-ink-2)]">
              Informasi ini tampil pada halaman etalase publik agar pembeli dapat menemukan dan
              menghubungi Anda langsung.
            </p>
          </div>

          {profileErr && (
            <div role="alert" className="p-3.5 rounded-[8px] border border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)] body-6 flex items-center gap-2">
              <WarningCircle size={18} weight="regular" aria-hidden="true" />
              <span>{profileErr}</span>
            </div>
          )}

          {profileMsg && (
            <div role="status" className="p-3.5 rounded-[8px] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-ink)] body-6 flex items-center gap-2">
              <CheckCircle size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <span>{profileMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="umkm-nama" label="Nama usaha" required>
                {(props) => (
                  <input
                    {...props}
                    value={namaUsaha}
                    onChange={(e) => setNamaUsaha(e.target.value)}
                    className="input-field"
                  />
                )}
              </Field>
              <Field id="umkm-kontak" label="Nomor WhatsApp atau Telepon" required>
                {(props) => (
                  <input
                    {...props}
                    type="tel"
                    value={kontak}
                    onChange={(e) => setKontak(e.target.value)}
                    className="input-field"
                  />
                )}
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field id="umkm-kategori" label="Kategori usaha" required>
                {(props) => (
                  <select
                    {...props}
                    value={kategoriId}
                    onChange={(e) => setKategoriId(e.target.value)}
                    className="input-field"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nama}
                      </option>
                    ))}
                  </select>
                )}
              </Field>

              <Field id="umkm-lokasi" label="Wilayah kecamatan" required>
                {(props) => (
                  <select
                    {...props}
                    value={lokasiId}
                    onChange={(e) => setLokasiId(e.target.value)}
                    className="input-field"
                  >
                    {locations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.nama}
                      </option>
                    ))}
                  </select>
                )}
              </Field>

              <Field id="umkm-jam" label="Jam buka" required>
                {(props) => (
                  <input
                    {...props}
                    value={jamBuka}
                    onChange={(e) => setJamBuka(e.target.value)}
                    className="input-field"
                  />
                )}
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="umkm-alamat" label="Alamat lengkap gerai" required>
                {(props) => (
                  <input
                    {...props}
                    value={alamatLengkap}
                    onChange={(e) => setAlamatLengkap(e.target.value)}
                    className="input-field"
                  />
                )}
              </Field>
              <ImageUploadInput
                id="umkm-sampul"
                label="Foto sampul gerai"
                value={fotoSampul}
                onChange={setFotoSampul}
                presets={IMAGE_PRESETS}
              />
            </div>

            <Field id="umkm-desc" label="Deskripsi singkat usaha" required>
              {(props) => (
                <textarea
                  {...props}
                  rows={3}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  className="input-field py-2.5 min-h-[88px]"
                />
              )}
            </Field>

            <div className="flex justify-end">
              <Button type="submit" variant="primary" loading={savingProfile}>
                {savingProfile ? "Menyimpan..." : "Simpan Profil Etalase"}
              </Button>
            </div>
          </form>
        </div>

        {/* QR Code & Visit Stats (FR-13, FR-14, FR-15) */}
        <aside className="lg:col-span-4 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <h2 className="title-2 text-[var(--color-ink)]">QR Code &amp; Tautan Publik</h2>
            <p className="caption-2">
              Cetak kode QR ini di meja kasir atau bagikan tautannya ke media sosial dan WhatsApp.
            </p>
          </div>

          <div
            ref={qrWrapperRef}
            className="mx-auto p-5 rounded-[12px] bg-[var(--color-paper-elevated)] text-[var(--color-ink)] border border-[var(--color-rule)]"
          >
            <QRCodeSVG
              value={`${publicUrl}?src=qr`}
              size={176}
              bgColor="transparent"
              fgColor="currentColor"
              level="M"
            />
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[var(--text-xs)] text-[var(--color-ink-2)] break-all bg-[var(--color-paper)] p-2.5 rounded-[8px] border border-[var(--color-rule)]">
              {publicUrl}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={handleCopyUrl}>
                <Copy size={15} weight="regular" aria-hidden="true" />
                <span>{copied ? "Tersalin" : "Salin Tautan"}</span>
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={handleDownloadQrSvg}>
                <DownloadSimple size={15} weight="regular" aria-hidden="true" />
                <span>Unduh SVG</span>
              </Button>
            </div>
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="w-full"
              onClick={() => setPosterOpen(true)}
            >
              <QrCode size={15} weight="regular" aria-hidden="true" />
              <span>Studio Poster Meja Kasir QR</span>
            </Button>
          </div>

          <div className="pt-4 border-t border-[var(--color-rule)] flex items-center justify-between">
            <span className="caption-4">Total kunjungan etalase</span>
            <span className="title-2 font-mono num text-[var(--color-ink)]">
              {umkm.jumlahKunjungan}
            </span>
          </div>
        </aside>
      </section>

      {/* Catalog CRUD (FR-10) */}
      <section className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-6 space-y-6">
        <div className="border-b border-[var(--color-rule)] pb-4">
          <h2 className="title-1 text-[var(--color-ink)]">Katalog Produk ({produkList.length})</h2>
          <p className="body-6 text-[var(--color-ink-2)]">
            Tambahkan menu atau produk beserta harga referensi dan foto agar mudah ditemukan calon
            pembeli.
          </p>
        </div>

        <form onSubmit={handleAddProduct} className="rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 sm:p-5 space-y-4">
          <h3 className="title-3 text-[var(--color-ink)]">Tambah Produk Baru</h3>
          {prodErr && (
            <p role="alert" className="body-6 text-[var(--color-error)]">
              {prodErr}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field id="prod-nama" label="Nama produk" required>
              {(props) => (
                <input
                  {...props}
                  value={prodNama}
                  onChange={(e) => setProdNama(e.target.value)}
                  placeholder="Contoh: Es Kopi Susu Aren"
                  className="input-field"
                />
              )}
            </Field>
            <Field id="prod-harga" label="Harga referensi (Rp)" required>
              {(props) => (
                <input
                  {...props}
                  type="number"
                  min={100}
                  value={prodHarga}
                  onChange={(e) => setProdHarga(e.target.value)}
                  placeholder="18000"
                  className="input-field"
                />
              )}
            </Field>
          </div>
          <ImageUploadInput
            id="prod-foto"
            label="Foto produk (pilih contoh atau unggah dari perangkat)"
            value={prodFoto}
            onChange={setProdFoto}
            presets={IMAGE_PRESETS}
          />
          <Field id="prod-desc" label="Deskripsi singkat">
            {(props) => (
              <input
                {...props}
                value={prodDeskripsi}
                onChange={(e) => setProdDeskripsi(e.target.value)}
                placeholder="Bahan, ukuran porsi, atau keunggulan produk"
                className="input-field"
              />
            )}
          </Field>
          <div className="flex justify-end">
            <Button type="submit" variant="primary" loading={addingProd}>
              <Plus size={16} weight="regular" aria-hidden="true" />
              <span>{addingProd ? "Menambahkan..." : "Tambahkan ke Etalase"}</span>
            </Button>
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {produkList.map((item) => (
            <article
              key={item.id}
              className="rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper)] flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-[var(--color-paper-2)]">
                <Image
                  src={item.foto}
                  alt={item.nama}
                  fill
                  sizes="(min-width: 1024px) 30vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="title-3 text-[var(--color-ink)]">{item.nama}</h3>
                    <button
                      type="button"
                      onClick={() => handleToggleProductAvailability(item)}
                      className={cn(
                        "shrink-0 px-2 py-0.5 rounded-[var(--radius-pill)] caption-4 border cursor-pointer transition-colors",
                        (item.tersedia ?? true)
                          ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                          : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-muted)]"
                      )}
                    >
                      {(item.tersedia ?? true) ? "Tampil" : "Sembunyi"}
                    </button>
                  </div>
                  <p className="caption-2 line-clamp-2">{item.deskripsi}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--color-rule)]">
                  <span className="body-4 font-mono num text-[var(--color-ink)]">
                    {formatRupiah(item.harga)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditProduct(item)}
                      aria-label={`Ubah produk ${item.nama}`}
                      className="btn btn--secondary btn--sm hit-target"
                    >
                      <PencilSimple size={15} weight="regular" aria-hidden="true" />
                      <span>Ubah</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(item.id)}
                      aria-label={`Hapus produk ${item.nama}`}
                      className="btn btn--danger btn--sm hit-target"
                    >
                      <Trash size={15} weight="regular" aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Printable QR Table Tent & Packaging Sticker Studio */}
      <DialogModal
        open={posterOpen}
        onClose={() => setPosterOpen(false)}
        title="Studio Poster Meja Kasir QR"
        description="Pilih gaya cetak, lalu cetak atau simpan PDF siap tempel di meja kasir maupun kemasan produk."
      >
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2 no-print" role="group" aria-label="Pilih gaya poster QR">
            {[
              { id: "pandan" as const, label: "Kertas Pandan Klasik" },
              { id: "monokrom" as const, label: "Minimalis Hemat Tinta" },
              { id: "stiker" as const, label: "Stiker Kemasan Kotak" },
            ].map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => setPosterStyle(style.id)}
                className={cn(
                  "min-h-[36px] px-3.5 rounded-[var(--radius-pill)] border caption-4 cursor-pointer transition-colors",
                  posterStyle === style.id
                    ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                    : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                )}
              >
                {style.label}
              </button>
            ))}
          </div>

          <div
            className={cn(
              "printable-sheet mx-auto text-center rounded-[12px] border p-6 space-y-4",
              posterStyle === "pandan" &&
                "max-w-[360px] border-[var(--color-accent)] bg-[var(--color-paper)]",
              posterStyle === "monokrom" &&
                "max-w-[360px] border-[var(--color-ink)] bg-[var(--surface-elevated)]",
              posterStyle === "stiker" &&
                "max-w-[270px] border-[var(--color-ink)] bg-[var(--color-paper)] p-5 space-y-3"
            )}
          >
            <div
              className={cn(
                "rounded-[8px] px-3 py-2",
                posterStyle === "pandan" &&
                  "bg-[var(--color-accent)] text-[var(--color-accent-ink)]",
                posterStyle !== "pandan" &&
                  "border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink)]"
              )}
            >
              <p className="caption-4 text-current">Etalase Resmi Pasar Lokal Pintar</p>
              <p className="title-2 font-editorial text-current mt-0.5">{namaUsaha}</p>
            </div>

            <div className="inline-flex flex-col items-center p-4 rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-elevated)] text-[var(--color-ink)]">
              <QRCodeSVG
                value={`${publicUrl}?src=qr`}
                size={posterStyle === "stiker" ? 148 : 188}
                bgColor="transparent"
                fgColor="currentColor"
                level="M"
              />
            </div>

            <div className="space-y-1">
              <p className="body-4 text-[var(--color-ink)]">
                Pindai untuk Lihat Menu &amp; Pesan via WhatsApp
              </p>
              <p className="caption-4">
                Jam buka: {jamBuka} / Kontak: {kontak}
              </p>
              <p className="font-mono text-[11px] text-[var(--color-ink-2)] break-all pt-1">
                {publicUrl}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 no-print">
            <Button type="button" variant="secondary" size="sm" onClick={handleDownloadQrSvg}>
              <DownloadSimple size={15} weight="regular" aria-hidden="true" />
              <span>Unduh QR SVG</span>
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={handlePrintPoster}>
              <Printer size={15} weight="regular" aria-hidden="true" />
              <span>Cetak / Simpan PDF Poster</span>
            </Button>
          </div>
        </div>
      </DialogModal>

      {/* Edit Product Modal */}
      <DialogModal
        open={Boolean(editingProd)}
        onClose={() => setEditingProd(null)}
        title="Ubah Detail Produk"
        description="Perbarui nama, harga referensi, foto, deskripsi, atau status tampilan produk di etalase."
      >
        <form onSubmit={handleUpdateProduct} className="space-y-4">
          {editProdErr && (
            <p role="alert" className="body-6 text-[var(--color-error)]">
              {editProdErr}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field id="edit-prod-nama" label="Nama produk" required>
              {(props) => (
                <input
                  {...props}
                  value={editProdNama}
                  onChange={(e) => setEditProdNama(e.target.value)}
                  className="input-field"
                />
              )}
            </Field>
            <Field id="edit-prod-harga" label="Harga referensi (Rp)" required>
              {(props) => (
                <input
                  {...props}
                  type="number"
                  min={100}
                  value={editProdHarga}
                  onChange={(e) => setEditProdHarga(e.target.value)}
                  className="input-field"
                />
              )}
            </Field>
          </div>
          <ImageUploadInput
            id="edit-prod-foto"
            label="Foto produk"
            value={editProdFoto}
            onChange={setEditProdFoto}
            presets={IMAGE_PRESETS}
          />
          <Field id="edit-prod-desc" label="Deskripsi singkat">
            {(props) => (
              <textarea
                {...props}
                rows={2}
                value={editProdDesc}
                onChange={(e) => setEditProdDesc(e.target.value)}
                className="input-field py-2.5 min-h-[76px]"
              />
            )}
          </Field>
          <label className="inline-flex items-center gap-2.5 cursor-pointer body-5 text-[var(--color-ink)]">
            <input
              type="checkbox"
              checked={editProdTersedia}
              onChange={(e) => setEditProdTersedia(e.target.checked)}
              className="h-5 w-5 accent-[var(--color-accent)]"
            />
            <span>Tampilkan produk ini di halaman etalase publik</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setEditingProd(null)}>
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={savingProdEdit}>
              {savingProdEdit ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
}

