"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  MagnifyingGlass,
  Storefront,
  SlidersHorizontal,
  ChartBar,
  Palette,
  Package,
  ClockCounterClockwise,
  ShieldCheck,
  SignIn,
  House,
  ArrowRight,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

interface QuickItem {
  id: string;
  label: string;
  hint: string;
  group: "Jelajah Publik" | "Ruang Kerja UMKM" | "Kreator & Tata Kelola";
  href: string;
  keywords: string;
  icon: React.ReactNode;
}

const ITEMS: QuickItem[] = [
  {
    id: "home",
    label: "Beranda Belanja UMKM",
    hint: "Produk dan toko UMKM lokal sekitar, 0% komisi",
    group: "Jelajah Publik",
    href: "/",
    keywords: "beranda home belanja produk umkm lokal",
    icon: <House size={18} weight="regular" />,
  },
  {
    id: "etalase",
    label: "Katalog UMKM Terverifikasi",
    hint: "Jelajahi warung, kedai, dan kerajinan di sekitar Anda",
    group: "Jelajah Publik",
    href: "/etalase",
    keywords: "etalase katalog umkm kopi kuliner batik kriya cari",
    icon: <Storefront size={18} weight="regular" />,
  },
  {
    id: "untuk-umkm",
    label: "Untuk UMKM & Kreator",
    hint: "Buka toko 0% komisi, 10 tema etalase, poster QR, & asisten SAW",
    group: "Jelajah Publik",
    href: "/untuk-umkm",
    keywords: "umkm buka toko saw kreator tema qr cara kerja",
    icon: <Storefront size={18} weight="regular" />,
  },
  {
    id: "simulasi-saw",
    label: "Simulasi Pilih Mitra (SAW)",
    hint: "Uji pembobotan dan perbandingan mitra lokal secara objektif",
    group: "Jelajah Publik",
    href: "/untuk-umkm#simulasi-saw",
    keywords: "saw simulasi playground pilih mitra bobot",
    icon: <SlidersHorizontal size={18} weight="regular" />,
  },
  {
    id: "kreator-lokal",
    label: "Galeri Kreator Lokal Semarang",
    hint: "Lihat portofolio fotografer produk, desainer kemasan, dan konten",
    group: "Jelajah Publik",
    href: "/kreator-lokal",
    keywords: "kreator fotografer desainer kemasan studio lokal portofolio",
    icon: <Palette size={18} weight="regular" />,
  },
  {
    id: "dampak",
    label: "Data Dampak Lokal",
    hint: "Statistik agregat transparan dan laporan siap cetak PDF",
    group: "Jelajah Publik",
    href: "/dampak",
    keywords: "dampak statistik laporan pdf sdg grafik",
    icon: <ChartBar size={18} weight="regular" />,
  },
  {
    id: "masuk",
    label: "Masuk / Coba Akun Demo",
    hint: "Akses ruang kerja UMKM, Kreator, atau Admin sekali klik",
    group: "Jelajah Publik",
    href: "/masuk",
    keywords: "masuk login akun demo juri daftar",
    icon: <SignIn size={18} weight="regular" />,
  },
  {
    id: "umkm-home",
    label: "Ringkasan Usaha UMKM",
    hint: "Pantau kunjungan katalog, kelengkapan toko, dan catatan",
    group: "Ruang Kerja UMKM",
    href: "/umkm",
    keywords: "umkm dashboard beranda pemilik usaha",
    icon: <Storefront size={18} weight="regular" />,
  },
  {
    id: "umkm-etalase",
    label: "Katalog Produk & QR Meja Kasir",
    hint: "Edit profil usaha, daftar menu, dan unduh QR Code",
    group: "Ruang Kerja UMKM",
    href: "/umkm/etalase",
    keywords: "qr code produk katalog profil usaha etalase",
    icon: <Storefront size={18} weight="regular" />,
  },
  {
    id: "umkm-kreator",
    label: "Cari Fotografer & Desainer Lokal",
    hint: "Ajukan kebutuhan foto produk, desain kemasan, atau promosi",
    group: "Ruang Kerja UMKM",
    href: "/umkm/kreator/permintaan-baru",
    keywords: "kreator desain foto produk brief saw rekomendasi",
    icon: <Palette size={18} weight="regular" />,
  },
  {
    id: "umkm-supplier",
    label: "Bandingkan Pemasok Bahan Baku",
    hint: "Kelola dan bandingkan pemasok berdasarkan harga, mutu, dan kirim",
    group: "Ruang Kerja UMKM",
    href: "/umkm/supplier/rekomendasi",
    keywords: "supplier pemasok bahan baku harga kirim saw",
    icon: <SlidersHorizontal size={18} weight="regular" />,
  },
  {
    id: "umkm-stok",
    label: "Hitung Persiapan Stok Besok",
    hint: "Perkirakan jumlah porsi hemat, pas, dan cadangan aman",
    group: "Ruang Kerja UMKM",
    href: "/umkm/stok",
    keywords: "stok inventaris harian proyeksi what if",
    icon: <Package size={18} weight="regular" />,
  },
  {
    id: "umkm-riwayat",
    label: "Riwayat Pilihan Mitra & Pemasok",
    hint: "Catatan lengkap bobot, persentase kecocokan, dan alasan pemilik",
    group: "Ruang Kerja UMKM",
    href: "/umkm/riwayat",
    keywords: "riwayat keputusan audit log history",
    icon: <ClockCounterClockwise size={18} weight="regular" />,
  },
  {
    id: "kreator-home",
    label: "Ruang Kerja Kreator Lokal",
    hint: "Kelola portofolio, kapasitas, dan permintaan masuk",
    group: "Kreator & Tata Kelola",
    href: "/kreator",
    keywords: "kreator studio portofolio permintaan masuk",
    icon: <Palette size={18} weight="regular" />,
  },
  {
    id: "admin-home",
    label: "Panel Kurasi & Master Admin",
    hint: "Verifikasi mitra baru, moderasi produk, dan data wilayah",
    group: "Kreator & Tata Kelola",
    href: "/admin",
    keywords: "admin verifikasi kurasi moderasi master kategori lokasi",
    icon: <ShieldCheck size={18} weight="regular" />,
  },
];

export function openCommandPalette() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("plp:open-command-palette"));
  }
}

export function CommandPalette() {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);

  const closePalette = React.useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => {
      previousFocusRef.current?.focus();
    });
  }, []);

  const openPalette = React.useCallback(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  }, []);

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) {
            previousFocusRef.current = document.activeElement as HTMLElement | null;
            setQuery("");
            setActiveIndex(0);
            return true;
          }
          requestAnimationFrame(() => previousFocusRef.current?.focus());
          return false;
        });
      } else if (e.key === "Escape") {
        setOpen((prev) => {
          if (prev) {
            requestAnimationFrame(() => previousFocusRef.current?.focus());
          }
          return false;
        });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("plp:open-command-palette", openPalette);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("plp:open-command-palette", openPalette);
    };
  }, [openPalette]);

  React.useEffect(() => {
    if (open) {
      const frame = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    }
  }, [open]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ITEMS;
    return ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.keywords.includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query]);

  function selectItem(item: QuickItem) {
    setOpen(false);
    router.push(item.href);
  }

  function handleInputKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      selectItem(filtered[activeIndex]);
    }
  }

  const activeItem = filtered[activeIndex];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
          }
          className="fixed inset-0 z-[var(--z-modal)] bg-[var(--color-backdrop)] flex items-start justify-center pt-[12vh] px-4 no-print"
          onClick={closePalette}
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi Cepat Pasar Lokal Pintar"
        >
          <motion.div
            initial={{ opacity: 0, scale: prefersReduced ? 1 : 0.97, y: prefersReduced ? 0 : 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: prefersReduced ? 1 : 0.97, y: prefersReduced ? 0 : 6 }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
            }
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-[var(--radius-card)] border border-[var(--color-rule-2)] bg-[var(--surface-elevated)] shadow-[var(--shadow-float)] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--color-rule)]">
              <MagnifyingGlass size={20} weight="regular" className="text-[var(--color-accent)] shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded={open}
                aria-controls="command-palette-list"
                aria-activedescendant={activeItem ? `cmd-opt-${activeItem.id}` : undefined}
                aria-label="Cari halaman atau fitur"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Cari katalog UMKM, fitur usaha, atau halaman..."
                className="w-full bg-transparent text-[var(--color-ink)] placeholder:text-[var(--color-muted)] body-3 focus:outline-none min-h-[36px]"
              />
              <button
                type="button"
                onClick={closePalette}
                aria-label="Tutup navigasi cepat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--color-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)] cursor-pointer shrink-0"
              >
                <X size={16} weight="regular" aria-hidden="true" />
              </button>
            </div>

            <div
              id="command-palette-list"
              role="listbox"
              aria-label="Daftar tujuan cepat"
              className="max-h-[54vh] overflow-y-auto p-2 space-y-1"
            >
              {filtered.length === 0 ? (
                <p className="py-8 text-center body-6 text-[var(--color-muted)]">
                  Tidak ada tujuan yang cocok untuk &quot;{query}&quot;.
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const selected = idx === activeIndex;
                  const showGroupHeader = idx === 0 || filtered[idx - 1].group !== item.group;
                  return (
                    <React.Fragment key={item.id}>
                      {showGroupHeader && (
                        <p className="px-3 pt-2.5 pb-1 caption-4 text-[var(--color-muted)]">
                          {item.group}
                        </p>
                      )}
                      <button
                        id={`cmd-opt-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => selectItem(item)}
                        className={cn(
                          "w-full text-left px-3 py-2.5 rounded-[8px] flex items-center justify-between gap-3 cursor-pointer transition-colors duration-[var(--dur-micro)]",
                          selected
                            ? "bg-[var(--color-accent-subtle)] text-[var(--color-ink)]"
                            : "text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
                        )}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={cn(
                              "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border",
                              selected
                                ? "border-[var(--color-accent)] bg-[var(--surface-elevated)] text-[var(--color-accent)]"
                                : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)]"
                            )}
                          >
                            {item.icon}
                          </span>
                          <div className="min-w-0">
                            <p className="body-4 text-[var(--color-ink)] truncate">{item.label}</p>
                            <p className="caption-4 truncate">{item.hint}</p>
                          </div>
                        </div>
                        <ArrowRight
                          size={15}
                          weight="regular"
                          aria-hidden="true"
                          className={cn(
                            "shrink-0 transition-opacity",
                            selected ? "opacity-100 text-[var(--color-accent)]" : "opacity-30"
                          )}
                        />
                      </button>
                    </React.Fragment>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] flex items-center justify-between gap-2 caption-4">
              <span>Gunakan panah atas/bawah dan Enter untuk berpindah instan</span>
              <span className="font-mono text-[11px] text-[var(--color-ink-2)]">Esc untuk tutup</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
