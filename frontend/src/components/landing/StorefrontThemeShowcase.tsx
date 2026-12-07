"use client";

import * as React from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  DownloadSimple,
  Palette,
  QrCode,
  Storefront,
} from "@phosphor-icons/react";
import {
  STOREFRONT_THEMES,
  resolveStorefrontTheme,
  type StorefrontThemeCategory,
  type StorefrontThemeId,
} from "@/lib/storefront-themes";
import { StorefrontLivePreview } from "@/components/themes/StorefrontLivePreview";
import { cn } from "@/lib/cn";

const SAMPLE_STORES = [
  {
    id: "kopi",
    label: "Kedai Kopi",
    slug: "kopi-roti-senja",
    namaUsaha: "Kedai Kopi & Roti Senja",
    deskripsi: "Kopi susu gula aren rumahan dan roti panggang segar setiap pagi di Tembalang.",
    jamBuka: "07.00 - 21.30 WIB",
    fotoSampul: "/images/hero-umkm-kopi.jpg",
    produk: {
      nama: "Es Kopi Susu Gula Aren",
      harga: 18000,
      foto: "/images/hero-umkm-kopi.jpg",
    },
  },
  {
    id: "tenun",
    label: "Wastra & Kriya",
    slug: "tenun-bumi-wastra",
    namaUsaha: "Tenun Bumi Wastra",
    deskripsi: "Busana linen dan selendang tenun ikat pewarna alam karya perajin Semarang Tengah.",
    jamBuka: "09.30 - 20.00 WIB",
    fotoSampul: "/images/umkm-batik-tenun.jpg",
    produk: {
      nama: "Kemeja Linen Tenun Indigo",
      harga: 245000,
      foto: "/images/umkm-batik-tenun.jpg",
    },
  },
  {
    id: "kuliner",
    label: "Sambal & Oleh-Oleh",
    slug: "dapur-sambal-bu-sari",
    namaUsaha: "Dapur Sambal Bu Sari",
    deskripsi: "Sambal botol rumahan tanpa pengawet, kacang bawang daun jeruk, dan abon rempah.",
    jamBuka: "08.00 - 19.00 WIB",
    fotoSampul: "/images/umkm-kuliner-sambal.jpg",
    produk: {
      nama: "Sambal Bawang Jeruk Purut 200g",
      harga: 28000,
      foto: "/images/umkm-kuliner-sambal.jpg",
    },
  },
] as const;

const THEME_FILTER_TABS: readonly { id: StorefrontThemeCategory; label: string }[] = [
  { id: "Semua", label: `Semua (${STOREFRONT_THEMES.length})` },
  { id: "Brutalist", label: "Brutalist Grid" },
  { id: "Terang", label: "Terang & Hangat" },
  { id: "Gelap", label: "Mode Gelap" },
];

function slugifyName(name: string, fallback: string): string {
  const clean = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return clean || fallback;
}

export function StorefrontThemeShowcase() {
  const [selectedThemeId, setSelectedThemeId] = React.useState<StorefrontThemeId>("brutalist-lime");
  const [filterGroup, setFilterGroup] = React.useState<StorefrontThemeCategory>("Semua");
  const [storeIdx, setStoreIdx] = React.useState(0);
  const [customStoreName, setCustomStoreName] = React.useState("");
  const [customTagline, setCustomTagline] = React.useState("");
  const [previewTab, setPreviewTab] = React.useState<"etalase" | "qr">("etalase");
  const qrSandboxRef = React.useRef<HTMLDivElement>(null);

  const visibleThemes = React.useMemo(
    () =>
      filterGroup === "Semua"
        ? STOREFRONT_THEMES
        : STOREFRONT_THEMES.filter((t) => t.categoryGroup === filterGroup),
    [filterGroup]
  );

  const activeTheme = resolveStorefrontTheme(selectedThemeId);
  const sampleStore = SAMPLE_STORES[storeIdx];
  const liveStoreName = customStoreName.trim() || sampleStore.namaUsaha;
  const liveDesc = customTagline.trim() || sampleStore.deskripsi;
  const liveSlug = customStoreName.trim()
    ? slugifyName(customStoreName, sampleStore.slug)
    : sampleStore.slug;

  function handleDownloadSandboxQr() {
    const svg = qrSandboxRef.current?.querySelector("svg");
    if (!svg) return;
    const svgStr = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `qr-kasir-${liveSlug}-${activeTheme.id}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section
      id="paket-tema-toko"
      aria-labelledby="showcase-tema-heading"
      className="py-18 lg:py-24 fx-paper-grain border-b border-[var(--color-rule)]"
    >
      <div className="container-page space-y-8">
        {/* Header + Filter Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-[60ch] space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-accent)]">
              <Palette size={14} weight="fill" aria-hidden="true" />
              <span>Studio Paket Tema &amp; QR Tanpa Coding ({STOREFRONT_THEMES.length} Desain)</span>
            </p>
            <h2 id="showcase-tema-heading" className="heading-2 text-[var(--color-ink)]">
              Pilih Paket Tema &amp; Desain Toko Publik Anda
            </h2>
            <p className="body-6 text-[var(--color-ink-2)]">
              Ketik nama usaha Anda sendiri, uji layout tema seketika, lalu cetak poster QR kasir
              otomatis sebelum mendaftar.
            </p>
          </div>

          <div
            role="group"
            aria-label="Saring gaya paket tema"
            className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-[12px] fx-inner-well self-start lg:self-auto"
          >
            {THEME_FILTER_TABS.map((tab) => {
              const active = filterGroup === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilterGroup(tab.id)}
                  className={cn(
                    "min-h-[38px] px-3 py-1.5 rounded-[8px] text-xs font-bold cursor-pointer transition-colors",
                    active
                      ? "fx-bevel-cobalt"
                      : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 12-Col Architectural Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left 7 Cols: Theme Selector Cards + Live Brand Sandbox Inputs */}
          <div className="lg:col-span-7 space-y-5">
            {/* Interactive Live Name & Slogan Sandbox Bar */}
            <div className="brutalist-card rounded-[12px] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-ink)]">
                  <Storefront size={15} weight="duotone" aria-hidden="true" className="text-[var(--color-accent)]" />
                  <span>Coba Langsung Nama Toko Anda</span>
                </span>
                {customStoreName || customTagline ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomStoreName("");
                      setCustomTagline("");
                    }}
                    className="text-xs font-bold text-[var(--color-accent)] hover:underline cursor-pointer"
                  >
                    Pakai contoh {sampleStore.label}
                  </button>
                ) : (
                  <span className="text-[11px] font-mono text-[var(--color-muted)]">
                    /etalase/{liveSlug}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sandbox-store-name" className="visually-hidden">
                    Nama toko contoh Anda
                  </label>
                  <input
                    id="sandbox-store-name"
                    type="text"
                    maxLength={48}
                    value={customStoreName}
                    onChange={(e) => setCustomStoreName(e.target.value)}
                    placeholder={`Ketik nama usaha (mis. ${sampleStore.namaUsaha})`}
                    className="input-field min-h-[40px] text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="sandbox-store-tagline" className="visually-hidden">
                    Deskripsi singkat toko contoh
                  </label>
                  <input
                    id="sandbox-store-tagline"
                    type="text"
                    maxLength={96}
                    value={customTagline}
                    onChange={(e) => setCustomTagline(e.target.value)}
                    placeholder="Slogan singkat atau produk andalan..."
                    className="input-field min-h-[40px] text-xs"
                  />
                </div>
              </div>
            </div>

            {/* 8 Selectable Theme Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {visibleThemes.map((theme, idx) => {
                const selected = selectedThemeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedThemeId(theme.id)}
                    className={cn(
                      "group text-left p-4 rounded-[12px] cursor-pointer flex flex-col justify-between gap-3 transition-colors",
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
                          {selected ? "Dipilih" : theme.badge}
                        </span>
                      </div>

                      <div>
                        <p className="title-3 text-[var(--color-ink)]">{theme.name}</p>
                        <p className="caption-2 mt-1 line-clamp-2">{theme.description}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[var(--color-rule)] flex items-center justify-between text-xs font-bold text-[var(--color-accent)]">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle
                          size={14}
                          weight={selected ? "fill" : "duotone"}
                          aria-hidden="true"
                        />
                        <span>{selected ? "Sedang dipratinjau" : "Pratinjau desain"}</span>
                      </span>
                      <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Mode Switch (Etalase vs Poster QR) + Sample Presets */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
            <div className="p-1.5 rounded-[10px] fx-inner-well flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-pressed={previewTab === "etalase"}
                  onClick={() => setPreviewTab("etalase")}
                  className={cn(
                    "inline-flex items-center gap-1.5 min-h-[32px] px-2.5 rounded-[7px] text-[11px] font-bold cursor-pointer transition-colors",
                    previewTab === "etalase"
                      ? "fx-bevel-light text-[var(--color-ink)]"
                      : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                  )}
                >
                  <Palette size={13} weight="bold" aria-hidden="true" />
                  <span>Etalase</span>
                </button>
                <button
                  type="button"
                  aria-pressed={previewTab === "qr"}
                  onClick={() => setPreviewTab("qr")}
                  className={cn(
                    "inline-flex items-center gap-1.5 min-h-[32px] px-2.5 rounded-[7px] text-[11px] font-bold cursor-pointer transition-colors",
                    previewTab === "qr"
                      ? "fx-bevel-light text-[var(--color-ink)]"
                      : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                  )}
                >
                  <QrCode size={13} weight="bold" aria-hidden="true" />
                  <span>Poster QR</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1 justify-end">
                {SAMPLE_STORES.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={storeIdx === idx}
                    onClick={() => setStoreIdx(idx)}
                    className={cn(
                      "min-h-[30px] px-2 rounded-[6px] text-[11px] font-bold cursor-pointer transition-colors",
                      storeIdx === idx
                        ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                        : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    )}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {previewTab === "etalase" ? (
              <StorefrontLivePreview
                theme={activeTheme}
                storeName={liveStoreName}
                storeSlug={liveSlug}
                description={liveDesc}
                openHours={sampleStore.jamBuka}
                coverImage={sampleStore.fotoSampul}
                sampleProduct={sampleStore.produk}
                footerActions={
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <Link
                      href={`/etalase/${sampleStore.slug}?tema=${activeTheme.id}`}
                      className="btn min-h-[42px] px-3.5 rounded-[9px] fx-bevel-light text-[var(--color-ink)] hover:border-[var(--color-ink)] text-xs font-bold no-underline justify-center"
                    >
                      <span>Lihat Halaman Penuh</span>
                      <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/daftar"
                      className="btn min-h-[42px] px-3.5 rounded-[9px] fx-bevel-cobalt text-xs font-bold no-underline justify-center"
                    >
                      <span>Pakai di Toko Saya</span>
                      <ArrowRight size={14} weight="bold" className="m-arrow" aria-hidden="true" />
                    </Link>
                  </div>
                }
              />
            ) : (
              <div
                style={{
                  backgroundColor: activeTheme.vars["--store-bg"],
                  borderColor: activeTheme.vars["--store-rule"],
                  color: activeTheme.vars["--store-ink"],
                }}
                className="brutalist-card rounded-[14px] border-[1.5px] p-5 space-y-4 text-center"
              >
                <div
                  style={{ borderColor: activeTheme.vars["--store-rule"] }}
                  className="flex items-center justify-between text-[11px] font-bold pb-2.5 border-b"
                >
                  <span>Poster Meja Kasir A5</span>
                  <span
                    style={{
                      backgroundColor: activeTheme.vars["--store-accent"],
                      color: activeTheme.vars["--store-accent-ink"],
                    }}
                    className="px-2 py-0.5 rounded-[5px]"
                  >
                    {activeTheme.name}
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="title-1 font-extrabold">{liveStoreName}</p>
                  <p style={{ color: activeTheme.vars["--store-muted"] }} className="text-xs line-clamp-2">
                    Pindai untuk lihat menu &amp; pesan langsung via WhatsApp (0% komisi)
                  </p>
                </div>

                <div
                  ref={qrSandboxRef}
                  style={{ borderColor: activeTheme.vars["--store-rule"] }}
                  className="mx-auto inline-flex p-4 rounded-[12px] border-[1.5px] bg-[var(--print-paper-tint)]"
                >
                  <QRCodeSVG
                    value={`https://pasarlokal.id/etalase/${liveSlug}?tema=${activeTheme.id}`}
                    size={160}
                    level="M"
                  />
                </div>

                <p style={{ color: activeTheme.vars["--store-muted"] }} className="font-mono text-[11px] truncate">
                  /etalase/{liveSlug}?tema={activeTheme.id}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadSandboxQr}
                    className="btn min-h-[42px] px-3.5 rounded-[9px] fx-bevel-light text-[var(--color-ink)] text-xs font-bold cursor-pointer"
                  >
                    <DownloadSimple size={15} weight="bold" aria-hidden="true" />
                    <span>Unduh QR (.svg)</span>
                  </button>
                  <Link
                    href="/daftar"
                    className="btn min-h-[42px] px-3.5 rounded-[9px] fx-bevel-cobalt text-xs font-bold no-underline justify-center"
                  >
                    <span>Buat Toko Sekarang</span>
                    <ArrowRight size={14} weight="bold" className="m-arrow" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
